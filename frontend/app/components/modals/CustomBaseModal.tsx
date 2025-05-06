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

    return (
        <div
            className={`custom-modal-overlay fixed top-0 left-0 z-9999 flex h-screen w-full justify-center backdrop-blur-sm ${modalClassName ?? ""}`}
        >
            <ClickAwayListener
                onClickAway={() => {
                    onClickAway();
                }}
            >
                <div
                    className={`animate-fadeInRight h-fit w-full bg-[#fff] ${modalContentClassName ?? ""}`}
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
