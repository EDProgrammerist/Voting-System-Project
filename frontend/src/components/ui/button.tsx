import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "radix-ui";

import { cn } from "@/lib/utils";

const buttonVariants = cva("", {
  variants: {
    variant: {
      default: "bg-primary text-primary-foreground hover:bg-primary/90",
      secondary: "bg-secondary text-secondary-foreground hover:bg-secondary/80",
      outline: "border-input bg-background text-foreground hover:bg-accent",
      ghost: "text-foreground hover:bg-accent",
      destructive: "bg-destructive/10 text-destructive hover:bg-destructive/20",
      link: "text-primary underline-offset-4 hover:underline",
      // Existing role-specific CSS owns layout, colors, and interaction states.
      project: "",
    },
    size: {
      default: "min-h-11 gap-2 px-4 py-2 text-sm",
      xs: "min-h-8 gap-1 px-2 py-1 text-xs",
      sm: "min-h-9 gap-1.5 px-3 py-1.5 text-sm",
      lg: "min-h-12 gap-2 px-6 py-3 text-base",
      icon: "size-11",
      "icon-xs": "size-8",
      "icon-sm": "size-9",
      "icon-lg": "size-12",
      project: "",
    },
  },
  defaultVariants: { variant: "default", size: "default" },
});

function Button({
  className,
  variant = "default",
  size = variant === "project" ? "project" : "default",
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : "button";

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(
        variant !== "project" &&
          "inline-flex shrink-0 items-center justify-center rounded-lg border border-transparent font-semibold transition-colors motion-reduce:transition-none disabled:cursor-not-allowed disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg]:size-5",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
        buttonVariants({ variant, size }),
        className,
      )}
      {...props}
    />
  );
}

export { Button };
