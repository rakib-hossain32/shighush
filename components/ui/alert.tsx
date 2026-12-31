import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { AlertCircleIcon, AlertTriangleIcon, CheckCircle2Icon, InfoIcon } from "lucide-react";

import { cn } from "@/lib/utils";

/**
 * Alert component for displaying contextual feedback messages.
 *
 * Supports variants: default, info, success, warning, destructive
 * 
 * Usage:
 * ```tsx
 * <Alert variant="warning">
 *   <AlertTitle>সতর্কতা</AlertTitle>
 *   <AlertDescription>
 *     এই তথ্য পরীক্ষা করুন।
 *   </AlertDescription>
 * </Alert>
 * ```
 */

const alertVariants = cva(
  "relative w-full rounded-none border-2 p-4 shadow-hard-sm [&>svg+div]:translate-y-[-3px] [&>svg]:absolute [&>svg]:left-4 [&>svg]:top-4 [&>svg]:size-5 [&>svg~*]:pl-8",
  {
    variants: {
      variant: {
        default: "border-foreground bg-card text-foreground",
        info: "border-primary bg-primary/10 text-primary [&>svg]:text-primary",
        success: "border-success bg-success/10 text-success dark:text-success [&>svg]:text-success dark:[&>svg]:text-success",
        warning: "border-warning bg-warning/10 text-warning dark:text-warning [&>svg]:text-warning dark:[&>svg]:text-warning",
        destructive:
          "border-destructive bg-destructive/10 text-destructive [&>svg]:text-destructive",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

const Alert = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement> & VariantProps<typeof alertVariants>
>(({ className, variant, ...props }, ref) => (
  <div
    ref={ref}
    role="alert"
    className={cn(alertVariants({ variant }), className)}
    {...props}
  />
));
Alert.displayName = "Alert";

const AlertTitle = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLHeadingElement>
>(({ className, ...props }, ref) => (
  <h5
    ref={ref}
    className={cn("mb-1 font-bold leading-none tracking-tight", className)}
    {...props}
  />
));
AlertTitle.displayName = "AlertTitle";

const AlertDescription = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLParagraphElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("text-sm leading-relaxed [&_p]:leading-relaxed", className)}
    {...props}
  />
));
AlertDescription.displayName = "AlertDescription";

/**
 * Alert icon helpers mapped to variants
 */
const AlertIcons = {
  default: AlertCircleIcon,
  info: InfoIcon,
  success: CheckCircle2Icon,
  warning: AlertTriangleIcon,
  destructive: AlertCircleIcon,
};

export { Alert, AlertTitle, AlertDescription, alertVariants, AlertIcons };
