import * as React from "react";

import { cn } from "@/lib/utils";

interface TextareaProps extends React.ComponentProps<"textarea"> {
    label?: string;
    disabled?: boolean;
    error?: boolean | string;
    hint?: string; // Optional hint text
}

const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
    ({ className, label, hint, error, disabled, ...props }, ref) => {
        let inputClasses = cn(
            `border-input placeholder:text-muted-foreground  focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive dark:bg-input/30 flex field-sizing-content min-h-16 w-full rounded-md border bg-transparent px-3 py-2 text-base shadow-xs transition-[color,box-shadow] outline-none focus-visible:ring-[3px] disabled:cursor-not-allowed disabled:opacity-50 md:text-sm`,
            className,
        );

        if (error) {
            inputClasses = cn(
                `border-input placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:ring-destructive/20 text-error-800 border-red-500 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive dark:bg-input/30 flex field-sizing-content min-h-16 w-full rounded-md border bg-transparent px-3 py-2 text-base shadow-xs transition-[color,box-shadow] outline-none focus-visible:ring-[3px] disabled:cursor-not-allowed disabled:opacity-50 md:text-sm`,
                className,
            );
        } else if (disabled) {
            inputClasses = cn(
                `border-input placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive dark:bg-input/30 flex field-sizing-content min-h-16 w-full rounded-md border bg-transparent px-3 py-2 text-base shadow-xs transition-[color,box-shadow] outline-none focus-visible:ring-[3px] disabled:cursor-not-allowed disabled:opacity-50 md:text-sm bg-gray-100 border-gray-300`,
                className,
            );
        }

        return (
            <div className={`relative w-full`}>
                {label && (
                    <label className="text-foreground mb-1 block text-sm font-medium">
                        {label}
                    </label>
                )}
                <textarea
                    ref={ref}
                    data-slot="textarea"
                    className={inputClasses}
                    disabled={disabled}
                    autoComplete="on"
                    {...props}
                />
                {hint && error && (
                    <p
                        className={`absolute bottom-[-17.5] text-xs ${
                            error ? "text-red-500" : "text-gray-500"
                        }`}
                    >
                        {hint}
                    </p>
                )}
            </div>
        );
    },
);

Textarea.displayName = "Textarea";

export { Textarea };
