#import <UIKit/UIKit.h>

NS_ASSUME_NONNULL_BEGIN

@interface KktcSheetTouchHandler : NSObject
+ (UIGestureRecognizer *)attachToView:(UIView *)view NS_SWIFT_NAME(attach(to:));
+ (void)detach:(UIGestureRecognizer *)handler fromView:(UIView *)view NS_SWIFT_NAME(detach(_:from:));
@end

NS_ASSUME_NONNULL_END
