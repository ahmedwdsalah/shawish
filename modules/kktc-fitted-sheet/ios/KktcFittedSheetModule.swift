import ExpoModulesCore
import FittedSheets
import UIKit

public final class KktcFittedSheetModule: Module {
    public func definition() -> ModuleDefinition {
        Name("KktcFittedSheet")

        View(KktcFittedSheetView.self) {
            Events("onPresent", "onDismiss", "onViewportChange", "onPresentationError")
            // Expo's Fabric shadow node reads this prop to make measure() agree
            // with touches dispatched inside the separately presented controller.
            Prop("layoutRoot") { (_: KktcFittedSheetView, _: Bool) in }
            Prop("isPresented") { (view: KktcFittedSheetView, value: Bool) in view.isPresented = value }
            Prop("ready") { (view: KktcFittedSheetView, value: Bool) in view.ready = value }
            Prop("contentHeight") { (view: KktcFittedSheetView, value: Double) in view.contentHeight = CGFloat(value) }
            Prop("maximumTopInset") { (view: KktcFittedSheetView, value: Double) in view.maximumTopInset = CGFloat(value) }
            Prop("surfaceColor") { (view: KktcFittedSheetView, value: UIColor) in view.surfaceColor = value }
            Prop("cornerRadius") { (view: KktcFittedSheetView, value: Double) in view.cornerRadius = CGFloat(value) }
            Prop("presenterCornerRadius") { (view: KktcFittedSheetView, value: Double) in view.presenterCornerRadius = CGFloat(value) }
            Prop("dimOpacity") { (view: KktcFittedSheetView, value: Double) in view.dimOpacity = CGFloat(value) }
            Prop("closeSize") { (view: KktcFittedSheetView, value: Double) in view.closeSize = CGFloat(value) }
            Prop("closeGap") { (view: KktcFittedSheetView, value: Double) in view.closeGap = CGFloat(value) }
            Prop("closeLabel") { (view: KktcFittedSheetView, value: String) in view.closeLabel = value }
            OnViewDidUpdateProps { (view: KktcFittedSheetView) in view.schedulePresentationUpdate() }
        }
    }
}

final class KktcFittedSheetView: ExpoView {
    let onPresent = EventDispatcher()
    let onDismiss = EventDispatcher()
    let onViewportChange = EventDispatcher()
    let onPresentationError = EventDispatcher()

    var isPresented = false {
        didSet { if isPresented { presentationRequested = true } }
    }
    var ready = false
    var contentHeight: CGFloat = 0
    var maximumTopInset: CGFloat = 0
    var surfaceColor = UIColor.white
    var cornerRadius: CGFloat = 0
    var presenterCornerRadius: CGFloat = 0
    var dimOpacity: CGFloat = 0
    var closeSize: CGFloat = 0
    var closeGap: CGFloat = 0
    var closeLabel = ""

    // Never put a controller-owned root view in the RN screen's hierarchy.
    // UIKit may adopt it into RNSScreen before FittedSheets establishes containment.
    private let stagingView = UIView()
    private let content = KktcSheetContentController()
    private var sheet: SheetViewController?
    private var reactChild: UIView?
    private var touchHandler: UIGestureRecognizer?
    private var closing = false
    private var presenting = false
    private var appliedHeight: CGFloat = 0
    private var presentationUpdateScheduled = false
    private var presentationRequested = false

    required init(appContext: AppContext? = nil) {
        super.init(appContext: appContext)
        addSubview(stagingView)
        content.onViewport = { [weak self] size, bottomInset in
            guard let self, self.sheet != nil else { return }
            self.onViewportChange(["width": size.width, "height": size.height, "bottomInset": bottomInset])
        }
    }

    override func mountChildComponentView(_ childComponentView: UIView, index: Int) {
        // A separately presented Fabric subtree needs its own native touch root, as in Expo UI's RNHostView.
        reactChild = childComponentView
        content.hostedView = sheet == nil ? nil : childComponentView
        let container: UIView
        if sheet == nil { container = stagingView }
        else { container = content.view }
        container.addSubview(childComponentView)
        if sheet != nil { attachTouchHandler() }
        childComponentView.frame = container.bounds
        childComponentView.autoresizingMask = [.flexibleWidth, .flexibleHeight]
        schedulePresentationUpdate()
    }

    override func unmountChildComponentView(_ childComponentView: UIView, index: Int) {
        detachTouchHandler()
        childComponentView.removeFromSuperview()
        reactChild = nil
        content.hostedView = nil
        isPresented = false
        schedulePresentationUpdate()
    }

    override func layoutSubviews() {
        super.layoutSubviews()
        stagingView.frame = bounds
        if sheet == nil { reactChild?.frame = stagingView.bounds }
    }

    override func didMoveToWindow() {
        super.didMoveToWindow()
        if window == nil { isPresented = false }
        schedulePresentationUpdate()
    }

    // UIKit presentation must start after Fabric finishes mounting and applying props.
    func schedulePresentationUpdate() {
        guard !presentationUpdateScheduled else { return }
        presentationUpdateScheduled = true
        DispatchQueue.main.async { [weak self] in
            guard let self else { return }
            self.presentationUpdateScheduled = false
            self.applyPresentation()
        }
    }

    private func reportPresentationError(_ message: String) {
        presentationRequested = false
        isPresented = false
        onPresentationError(["message": message])
    }

    private func attachTouchHandler() {
        guard touchHandler == nil, let reactChild else { return }
        touchHandler = KktcSheetTouchHandler.attach(to: reactChild)
    }

    private func detachTouchHandler() {
        if let touchHandler, let reactChild {
            KktcSheetTouchHandler.detach(touchHandler, from: reactChild)
        }
        touchHandler = nil
    }

    private func applyPresentation() {
        guard isPresented else {
            if sheet == nil, presentationRequested {
                // Closed before measurement/presentation finished: release the JS
                // wrapper even though UIKit never had a controller to dismiss.
                presentationRequested = false
                onDismiss([:])
            } else {
                dismissSheet(animated: window != nil && !UIAccessibility.isReduceMotionEnabled)
            }
            return
        }
        guard ready, contentHeight.isFinite, contentHeight > 0, window != nil, reactChild != nil, !closing else { return }

        if let sheet {
            guard !presenting else { return }
            if sheet.minimumSpaceAbovePullBar != maximumTopInset {
                sheet.minimumSpaceAbovePullBar = maximumTopInset
            }
            if abs(appliedHeight - contentHeight) > 0.5 {
                appliedHeight = contentHeight
                sheet.setSizes([.fixed(contentHeight)], animated: !UIAccessibility.isReduceMotionEnabled)
            }
            return
        }

        guard let presenter = appContext?.utilities?.currentViewController(), !presenter.isBeingDismissed else {
            reportPresentationError("No presenting view controller is available")
            return
        }
        guard presenter.viewIfLoaded?.window === window else {
            reportPresentationError("The presenting view controller is not attached to this window")
            return
        }
        // A push or another modal may still be finishing. Wait for that real
        // UIKit transition rather than attempting an overlapping presentation.
        if let transition = presenter.transitionCoordinator {
            let waiting = transition.animate(alongsideTransition: nil) { [weak self] _ in
                self?.schedulePresentationUpdate()
            }
            if waiting { return }
        }
        var options = SheetOptions()
        if UIAccessibility.isReduceMotionEnabled { options.transitionDuration = 0 }
        options.pullBarHeight = 0
        options.presentingViewCornerRadius = presenterCornerRadius
        options.shouldExtendBackground = true
        options.shrinkPresentingViewController = true
        options.useFullScreenMode = true
        options.horizontalPadding = 0

        // Detach the old controller before constructing FittedSheets: its initializer
        // loads the wrapper and calls addChild immediately, before present(...).
        detachContentController()
        content.view.backgroundColor = surfaceColor
        content.view.frame = stagingView.bounds
        content.hostedView = reactChild
        if let reactChild {
            content.view.addSubview(reactChild)
            reactChild.frame = content.view.bounds
        }
        attachTouchHandler()
        let controller = SheetViewController(controller: content, sizes: [.fixed(contentHeight)], options: options)
        controller.minimumSpaceAbovePullBar = maximumTopInset
        controller.cornerRadius = cornerRadius
        controller.cornerCurve = .continuous
        controller.contentBackgroundColor = surfaceColor
        controller.overlayColor = UIColor.black.withAlphaComponent(dimOpacity)
        controller.autoAdjustToKeyboard = true
        controller.dismissOnOverlayTap = true
        controller.dismissOnPull = true
        controller.allowPullingPastMaxHeight = false
        controller.shouldDismiss = { [weak self] _ in
            self?.isPresented = false
            self?.closing = true
            self?.content.view.endEditing(true)
            return true
        }
        controller.didDismiss = { [weak self] dismissedController in
            guard let self, self.sheet === dismissedController,
                  self.closing || dismissedController.presentingViewController == nil else { return }
            self.didDismissSheet()
        }
        sheet = controller
        appliedHeight = contentHeight
        presenting = true
        installCloseButton(on: controller)
        // Retain the owner through opening so unmounting mid-transition can still
        // dismiss the presented controller in this completion.
        presenter.present(controller, animated: !UIAccessibility.isReduceMotionEnabled) { [self] in
            presenting = false
            if isPresented && window != nil { onPresent([:]) }
            else { isPresented = false }
            schedulePresentationUpdate()
        }
    }

    private func installCloseButton(on sheet: SheetViewController) {
        let button = UIButton(type: .custom)
        button.translatesAutoresizingMaskIntoConstraints = false
        button.accessibilityLabel = closeLabel
        button.layer.cornerRadius = closeSize / 2
        button.clipsToBounds = true
        button.backgroundColor = UIColor(white: 0.2, alpha: 0.9)
        button.setImage(UIImage(systemName: "xmark", withConfiguration: UIImage.SymbolConfiguration(pointSize: closeSize / 2, weight: .medium)), for: .normal)
        button.tintColor = .white
        button.addTarget(self, action: #selector(closePressed), for: .touchUpInside)
        sheet.view.addSubview(button)
        NSLayoutConstraint.activate([
            button.widthAnchor.constraint(equalToConstant: closeSize),
            button.heightAnchor.constraint(equalToConstant: closeSize),
            button.centerXAnchor.constraint(equalTo: sheet.view.centerXAnchor),
            button.bottomAnchor.constraint(equalTo: sheet.contentViewController.view.topAnchor, constant: -closeGap)
        ])
    }

    @objc private func closePressed() {
        isPresented = false
        schedulePresentationUpdate()
    }

    private func dismissSheet(animated: Bool) {
        guard let sheet, !closing, !presenting else { return }
        closing = true
        content.view.endEditing(true)
        // FittedSheets restores the presenting screen in didDismiss, after its own transition finishes.
        sheet.attemptDismiss(animated: animated)
    }

    private func detachContentController() {
        if content.parent != nil {
            content.willMove(toParent: nil)
            content.view.removeFromSuperview()
            content.removeFromParent()
        } else {
            content.view.removeFromSuperview()
        }
    }

    private func didDismissSheet() {
        detachTouchHandler()
        content.hostedView = nil
        detachContentController()
        sheet = nil
        closing = false
        presenting = false
        isPresented = false
        presentationRequested = false
        if let reactChild {
            stagingView.addSubview(reactChild)
            reactChild.frame = stagingView.bounds
        }
        onDismiss([:])
    }
}

private final class KktcSheetContentController: UIViewController {
    weak var hostedView: UIView?
    var onViewport: ((CGSize, CGFloat) -> Void)?
    private var lastSize = CGSize.zero
    private var lastBottomInset: CGFloat = -1

    override func loadView() { view = UIView() }

    override func viewDidLayoutSubviews() {
        super.viewDidLayoutSubviews()
        hostedView?.frame = view.bounds
        let size = view.bounds.size
        let bottom = view.safeAreaInsets.bottom
        guard size.width > 0, size.height > 0,
              size != lastSize || bottom != lastBottomInset else { return }
        lastSize = size
        lastBottomInset = bottom
        onViewport?(size, bottom)
    }
}
