"use client";

import React, { useState } from "react";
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
import authBackgroundImageOne from "../../public/images/auth-bg-1.svg";
import authBackgroundImageTwo from "../../public/images/auth-bg-2.svg";
import { StaticImport } from "next/dist/shared/lib/get-img-props";
import { RxDotFilled } from "react-icons/rx";

const images = [
    authBackgroundImageOne,
    authBackgroundImageTwo,
] as StaticImport[];

const slides = [
    {
        url: "https://images.unsplash.com/photo-1531297484001-80022131f5a1?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=2620&q=80",
    },
    {
        url: "https://images.unsplash.com/photo-1488590528505-98d2b5aba04b?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=2670&q=80",
    },
    {
        url: "https://images.unsplash.com/photo-1661961112951-f2bfd1f253ce?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=2672&q=80",
    },

    {
        url: "https://images.unsplash.com/photo-1512756290469-ec264b7fbf87?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=2253&q=80",
    },
    {
        url: "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=2671&q=80",
    },
];

const AuthBackgroundSlider = () => {
    let [current, setCurrent] = useState(0);

    const [currentIndex, setCurrentIndex] = useState(0);

    const handleDotClick = (index: number) => {
        setCurrentIndex(index);
    };

    const prevSlide = () => {
        const isFirstSlide = currentIndex === 0;
        const newIndex = isFirstSlide ? slides.length - 1 : currentIndex - 1;
        setCurrentIndex(newIndex);
    };

    const nextSlide = () => {
        const isLastSlide = currentIndex === slides.length - 1;
        const newIndex = isLastSlide ? 0 : currentIndex + 1;
        setCurrentIndex(newIndex);
    };

    const goToSlide = slideIndex => {
        setCurrentIndex(slideIndex);
    };

    // let previousSlide = () => {
    //     if (current === 0) setCurrent(images.length - 1);
    //     else setCurrent(current - 1);
    // };

    // let nextSlide = () => {
    //     if (current === images.length - 1) setCurrent(0);
    //     else setCurrent(current + 1);
    // };

    const settings = {
        // dots: true,
        // infinite: true,
        // speed: 1000,
        // slidesToShow: 1,
        // slidesToScroll: 1,
        // autoplay: true,
        // autoplaySpeed: 3000,
        // arrows: true,
        // fade: true, // nicer transition
        dots: true,
        infinite: true,
        speed: 500,
        slidesToShow: 1,
        slidesToScroll: 1,
        arrows: true,
    };

    const items = [
        <div className="relative h-full w-full overflow-hidden rounded-2xl">
            {" "}
            <Image
                src={authBackgroundImageOne}
                alt="Background 1"
                fill
                className="object-fill"
                priority
            />
        </div>,
        <div className="relative h-full w-full overflow-hidden rounded-2xl">
            {" "}
            <Image
                src={authBackgroundImageTwo}
                alt="Background 1"
                fill
                className="object-fill"
                priority
            />
        </div>,
    ];

    return (
        <div className="relative m-auto h-full w-full max-w-[1400px] px-1 py-2">
            {/* <div
                style={{ backgroundImage: `url(${images[currentIndex]})` }}
                className="h-full w-full rounded-2xl bg-cover duration-500"
            ></div> */}

            <div className="h-[300px] w-full overflow-hidden rounded-2xl text-center">
                <Image
                    src={images[currentIndex]}
                    alt="Background 1"
                    fill
                    className="h-full object-cover"
                    priority
                />
            </div>

            {/* <div className="top-4 flex justify-center py-2">
                {slides.map((slide, slideIndex) => (
                    <div
                        key={slideIndex}
                        onClick={() => goToSlide(slideIndex)}
                        className="cursor-pointer text-2xl"
                    >
                        <RxDotFilled />
                    </div>
                ))}
            </div> */}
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
