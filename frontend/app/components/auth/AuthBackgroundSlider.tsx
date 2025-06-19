"use client";

import React, { useEffect, useState } from "react";
import Slider from "react-slick";
import Image from "next/image";
import AliceCarousel from "react-alice-carousel";
import {
    BsFillArrowRightCircleFill,
    BsFillArrowLeftCircleFill,
    BsChevronCompactLeft,
    BsChevronCompactRight,
} from "react-icons/bs";
import "react-alice-carousel/lib/alice-carousel.css";
import { StaticImport } from "next/dist/shared/lib/get-img-props";
import authBackgroundImageOne from "../../public/images/auth-bg-1.svg";
import authBackgroundImageTwo from "../../public/images/auth-bg-2.svg";
import authBackgroundImageThree from "../../public/images/auth-bg-3.svg";
import { AnimatePresence, motion } from "framer-motion";

const images = [
    authBackgroundImageOne,
    authBackgroundImageTwo,
    authBackgroundImageThree,
] as StaticImport[];

const AUTOPLAY_INTERVAL = 8000; // 3 seconds

const AuthBackgroundSlider = () => {
    const [currentIndex, setCurrentIndex] = useState(0);

    useEffect(() => {
        const interval = setInterval(() => {
            setCurrentIndex(prevIndex =>
                prevIndex === images.length - 1 ? 0 : prevIndex + 1,
            );
        }, AUTOPLAY_INTERVAL);

        return () => clearInterval(interval); // Clean up on unmount
    }, []);

    const handleDotClick = (index: number) => {
        setCurrentIndex(index);
    };

    return (
        <div className="relative m-auto h-full w-full max-w-[1400px] px-1 py-2">
            <div className="relative h-full min-h-[300px] w-full overflow-hidden rounded-2xl text-center">
                <AnimatePresence mode="wait">
                    <motion.div
                        key={currentIndex}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.8 }}
                        className="absolute inset-0 h-full w-full overflow-hidden"
                    >
                        <Image
                            src={images[currentIndex]}
                            fill
                            alt="Background image"
                            className="w-full !rounded-2xl object-cover"
                            priority
                        />
                    </motion.div>
                </AnimatePresence>
            </div>

            <div className="absolute bottom-4 left-[50%] mx-auto mt-10 flex w-auto items-center justify-center gap-2.5">
                {images.map((_, index) => (
                    <button
                        key={index}
                        onClick={() => handleDotClick(index)}
                        className={`h-2 w-2 cursor-pointer rounded-full text-center ${
                            currentIndex === index
                                ? "bg-yellow-500"
                                : "bg-gray-400"
                        }`}
                    />
                ))}
            </div>
        </div>
    );
};

export default AuthBackgroundSlider;
