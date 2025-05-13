import React, { PropsWithChildren } from "react";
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
                    className={`animate-fadeInRight h-fit w-full bg-[#fff] dark:bg-[#000] border dark:border-[#22262F] ${modalContentClassName ?? ""}`}
                >
                    <div
                        className={`h-full w-full ${modalChildrenClassName ?? ""}`}
                    >
                        {children}
                    </div>
                </div>
            </ClickAwayListener>
        </div>
    );
};

export default CustomBaseModal;
