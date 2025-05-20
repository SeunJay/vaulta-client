import React, { PropsWithChildren, useEffect, useRef } from "react";
import ClickAwayListener from "react-click-away-listener";

export interface IModal extends PropsWithChildren {
    isOpen: boolean;
    modalClassName?: string;
    modalChildrenClassName?: string;
    modalContentClassName?: string;
    onClickAway: () => void;
}

const CustomBaseModal = ({
    children,
    isOpen,
    onClickAway,
    modalClassName,
    modalChildrenClassName,
    modalContentClassName,
}: IModal) => {
    const modalRef = useRef<HTMLDivElement>(null);
    const timeoutRef = useRef<NodeJS.Timeout | null>(null);

    useEffect(() => {
        if (!isOpen) return;

        // Delay mounting listener to avoid triggering on initial render
        timeoutRef.current = setTimeout(() => {
            document.addEventListener("mousedown", handleClickOutside);
        }, 0);

        return () => {
            if (timeoutRef.current) clearTimeout(timeoutRef.current);
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, [isOpen]);

    const handleClickOutside = (event: MouseEvent) => {
        if (
            modalRef.current &&
            !modalRef.current.contains(event.target as Node)
        ) {
            onClickAway();
        }
    };

    if (!isOpen) return null;

    // custom-modal-overlay

    return (
        <div
            className={`fixed top-0 left-0 z-9999 flex h-screen w-full items-center justify-center bg-black/50 ${modalClassName ?? ""}`}
        >
            <ClickAwayListener
                onClickAway={() => {
                    onClickAway();
                }}
            >
                <div
                    className={`animate-fadeInRight h-fit w-full border bg-[#fff] z-9999 dark:border-[#22262F] dark:bg-[#000] ${modalContentClassName ?? ""}`}
                >
                    <div
                        className={`h-full w-full z-9999 ${modalChildrenClassName ?? ""}`}
                    >
                        {children}
                    </div>
                </div>
            </ClickAwayListener>
        </div>
    );
};

export default CustomBaseModal;
