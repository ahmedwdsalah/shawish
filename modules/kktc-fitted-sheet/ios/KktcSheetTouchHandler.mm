#import "KktcSheetTouchHandler.h"
#import <React/RCTSurfaceTouchHandler.h>

@implementation KktcSheetTouchHandler
+ (UIGestureRecognizer *)attachToView:(UIView *)view {
  RCTSurfaceTouchHandler *handler = [RCTSurfaceTouchHandler new];
  [handler attachToView:view];
  return handler;
}

+ (void)detach:(UIGestureRecognizer *)handler fromView:(UIView *)view {
  if ([handler isKindOfClass:RCTSurfaceTouchHandler.class]) {
    [(RCTSurfaceTouchHandler *)handler detachFromView:view];
  }
}
@end
