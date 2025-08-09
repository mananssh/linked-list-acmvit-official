"use client";

import React, {
    useEffect,
    useLayoutEffect,
    useMemo,
    useRef,
    useState,
} from "react";
import { gsap } from "gsap";

const useMedia = (
    queries: string[],
    values: number[],
    defaultValue: number
): number => {
    const get = () => {
        if (typeof window === "undefined") return defaultValue;
        return values[queries.findIndex((q) => window.matchMedia(q).matches)] ?? defaultValue;
    };

    const [value, setValue] = useState<number>(get);

    useEffect(() => {
        if (typeof window === "undefined") return;
        const handler = () => setValue(get);
        queries.forEach((q) => window.matchMedia(q).addEventListener("change", handler));
        return () =>
            queries.forEach((q) =>
                window.matchMedia(q).removeEventListener("change", handler)
            );
    }, [queries]);

    return value;
};

const useMeasure = <T extends HTMLElement>() => {
    const ref = useRef<T | null>(null);
    const [size, setSize] = useState({ width: 0, height: 0 });

    useLayoutEffect(() => {
        if (!ref.current) return;
        const ro = new ResizeObserver(([entry]) => {
            const { width, height } = entry.contentRect;
            setSize({ width, height });
        });
        ro.observe(ref.current);
        return () => ro.disconnect();
    }, []);

    return [ref, size] as const;
};

const preloadImages = async (urls: string[]): Promise<void> => {
    await Promise.all(
        urls.map(
            (src) =>
                new Promise<void>((resolve) => {
                    const img = new Image();
                    img.src = src;
                    img.onload = img.onerror = () => resolve();
                })
        )
    );
};

interface Item {
    id: string;
    img: string;
    height: number;
    title: string;
    description: string;
    mainCharacterId: string;
    sideCharacterIds?: string[];
    eventDate?: Date;
    location?: string;
    eventType?: string;
    mood?: string;
    impactLevel?: number;
    images?: string[];
    tags?: string[];
    isFeatured?: boolean;
}

interface MasonryProps {
    items: Item[];
    ease?: string;
    duration?: number;
    stagger?: number;
    animateFrom?: "bottom" | "top" | "left" | "right" | "center" | "random";
    scaleOnHover?: boolean;
    hoverScale?: number;
    blurToFocus?: boolean;
    colorShiftOnHover?: boolean;
}

interface ModalProps {
    item?: Item | null;
    isOpen: boolean;
    onClose: () => void;
    children?: React.ReactNode;
    title?: string;
}

const Modal: React.FC<ModalProps> = ({ item, isOpen, onClose, children, title }) => {
    const modalRef = useRef<HTMLDivElement>(null);
    const overlayRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (isOpen && modalRef.current && overlayRef.current) {
            // Reset initial state
            modalRef.current.style.opacity = '0';
            modalRef.current.style.transform = 'scale(0.8) translateY(20px)';
            overlayRef.current.style.opacity = '0';

            // Force reflow
            modalRef.current.offsetHeight;

            // Animate in
            overlayRef.current.style.transition = 'opacity 0.3s ease-out';
            overlayRef.current.style.opacity = '1';

            modalRef.current.style.transition = 'all 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)';
            modalRef.current.style.opacity = '1';
            modalRef.current.style.transform = 'scale(1) translateY(0px)';
        }
    }, [isOpen]);

    const handleClose = () => {
        if (modalRef.current && overlayRef.current) {
            modalRef.current.style.transition = 'all 0.2s ease-in';
            modalRef.current.style.opacity = '0';
            modalRef.current.style.transform = 'scale(0.8) translateY(20px)';

            overlayRef.current.style.transition = 'opacity 0.2s ease-in';
            overlayRef.current.style.opacity = '0';

            setTimeout(() => {
                onClose();
            }, 200);
        } else {
            onClose();
        }
    };

    const handleOverlayClick = (e: React.MouseEvent) => {
        if (e.target === e.currentTarget) {
            handleClose();
        }
    };

    useEffect(() => {
        const handleEscape = (e: KeyboardEvent) => {
            if (e.key === 'Escape' && isOpen) {
                handleClose();
            }
        };

        if (isOpen) {
            document.addEventListener('keydown', handleEscape);
            document.body.style.overflow = 'hidden';
        }

        return () => {
            document.removeEventListener('keydown', handleEscape);
            document.body.style.overflow = 'unset';
        };
    }, [isOpen]);

    if (!isOpen) return null;

    return (
        <div
            ref={overlayRef}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            onClick={handleOverlayClick}
            style={{ opacity: 0 }}
        >
            {/* Backdrop */}
            <div className="absolute inset-0 bg-black/80 backdrop-blur-md" />

            {/* Modal */}
            <div
                ref={modalRef}
                className="relative max-w-4xl max-h-[90vh] w-full bg-[#000] rounded-2xl shadow-2xl overflow-auto border border-[#4E4E60]/30"
                onClick={(e) => e.stopPropagation()}
                style={{ opacity: 0, transform: 'scale(0.8) translateY(20px)' }}
            >
                {/* Close button */}
                <button
                    onClick={handleClose}
                    className="absolute top-4 right-4 z-10 w-10 h-10 flex items-center justify-center bg-[#2A2A3C]/80 hover:bg-[#4E4E60]/80 rounded-full text-white/80 hover:text-white transition-all duration-200 backdrop-blur-sm group"
                    aria-label="Close modal"
                >
                    <svg
                        width="18"
                        height="18"
                        viewBox="0 0 24 24"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                        className="group-hover:scale-110 transition-transform duration-200"
                    >
                        <path
                            d="M18 6L6 18M6 6L18 18"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        />
                    </svg>
                </button>

                {/* Content */}
                {children ? (
                    <div className="p-8">
                        {title && (
                            <h2 className="text-2xl md:text-3xl font-bold text-white mb-6">
                                {title}
                            </h2>
                        )}
                        <div className="text-white/90">
                            {children}
                        </div>
                    </div>
                ) : item ? (
                    <div className="flex flex-col md:flex-row h-full">
                        {/* Image section - Fixed to show entire image */}
                        {item.images && (
                            <div className="w-full md:w-1/2 h-[300px] md:h-full flex items-center justify-center bg-black p-4">
                                <img
                                    src={item.images[0]}
                                    alt={item.title || 'Event image'}
                                    className="max-w-full max-h-full object-contain"
                                />
                            </div>
                        )}

                        {/* Content section */}
                        <div className={`${item.images ? 'md:w-1/2' : 'w-full'} p-6 md:p-8 overflow-y-auto`}>
                            <div className="space-y-4">
                                {/* Fixed: Show mood if available */}
                                {item.mood && (
                                    <span className="inline-block px-3 py-1 text-xs font-semibold text-blue-300 bg-blue-500/20 rounded-full uppercase tracking-wide border border-blue-500/30">
                                        {item.mood}
                                    </span>
                                )}

                                <h2 className="text-2xl md:text-3xl font-bold text-white">
                                    {item.title || 'Event Title'}
                                </h2>

                                {item.eventDate && (
                                    <div className="flex items-center text-white/70">
                                        <svg className="w-5 h-5 mr-3 text-white/60" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                        </svg>
                                        {item.eventDate.toDateString()}
                                    </div>
                                )}

                                {item.location && (
                                    <div className="flex items-center text-white/70">
                                        <svg className="w-5 h-5 mr-3 text-white/60" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                                        </svg>
                                        {item.location}
                                    </div>
                                )}

                                {item.description && (
                                    <div className="pt-4">
                                        <h3 className="text-lg font-semibold text-white mb-3">Description</h3>
                                        <p className="text-white/80 leading-relaxed">
                                            {item.description}
                                        </p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="p-8 text-center text-white/60">
                        No content to display
                    </div>
                )}
            </div>
        </div>
    );
};

const Masonry: React.FC<MasonryProps> = ({
    items,
    ease = "power3.out",
    duration = 0.6,
    stagger = 0.05,
    animateFrom = "bottom",
    scaleOnHover = true,
    hoverScale = 0.95,
    blurToFocus = true,
    colorShiftOnHover = false,
}) => {
    const columns = useMedia(
        [
            "(min-width:1500px)",
            "(min-width:1000px)",
            "(min-width:600px)",
            "(min-width:400px)",
        ],
        [5, 4, 3, 2],
        1
    );

    const [containerRef, { width }] = useMeasure<HTMLDivElement>();
    const [imagesReady, setImagesReady] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedItem, setSelectedItem] = useState<Item | null>(null);
    const [hoveredId, setHoveredId] = useState<string | null>(null);

    const getInitialPosition = (item: any) => {
        const containerRect = containerRef.current?.getBoundingClientRect();
        if (!containerRect) return { x: item.x, y: item.y };

        let direction = animateFrom;
        if (animateFrom === "random") {
            const dirs = ["top", "bottom", "left", "right"];
            direction = dirs[
                Math.floor(Math.random() * dirs.length)
            ] as typeof animateFrom;
        }

        switch (direction) {
            case "top":
                return { x: item.x, y: -200 };
            case "bottom":
                return { x: item.x, y: window.innerHeight + 200 };
            case "left":
                return { x: -200, y: item.y };
            case "right":
                return { x: window.innerWidth + 200, y: item.y };
            case "center":
                return {
                    x: containerRect.width / 2 - item.w / 2,
                    y: containerRect.height / 2 - item.h / 2,
                };
            default:
                return { x: item.x, y: item.y + 100 };
        }
    };

    useEffect(() => {
        preloadImages(items.map((i) => i.img)).then(() => setImagesReady(true));
    }, [items]);

    const grid = useMemo(() => {
        if (!width) return [];
        const colHeights = new Array(columns).fill(0);
        const gap = 16;
        const totalGaps = (columns - 1) * gap;
        const columnWidth = (width - totalGaps) / columns;

        return items.map((child) => {
            const col = colHeights.indexOf(Math.min(...colHeights));
            const x = col * (columnWidth + gap);
            const height = child.height / 2;
            const y = colHeights[col];

            colHeights[col] += height + gap;
            return { ...child, x, y, w: columnWidth, h: height };
        });
    }, [columns, items, width]);

    const hasMounted = useRef(false);

    useLayoutEffect(() => {
        if (!imagesReady) return;

        grid.forEach((item, index) => {
            const selector = `[data-key="${item.id}"]`;
            const animProps = { x: item.x, y: item.y, width: item.w, height: item.h };

            if (!hasMounted.current) {
                const start = getInitialPosition(item);
                gsap.fromTo(
                    selector,
                    {
                        opacity: 0,
                        x: start.x,
                        y: start.y,
                        width: item.w,
                        height: item.h,
                        ...(blurToFocus && { filter: "blur(10px)" }),
                    },
                    {
                        opacity: 1,
                        ...animProps,
                        ...(blurToFocus && { filter: "blur(0px)" }),
                        duration: 0.8,
                        ease: "power3.out",
                        delay: index * stagger,
                    }
                );
            } else {
                gsap.to(selector, {
                    ...animProps,
                    duration,
                    ease,
                    overwrite: "auto",
                });
            }
        });

        hasMounted.current = true;
    }, [grid, imagesReady, stagger, animateFrom, blurToFocus, duration, ease]);

    const handleMouseEnter = (id: string, element: HTMLElement) => {
        setHoveredId(id);
        if (scaleOnHover) {
            gsap.to(`[data-key="${id}"]`, {
                scale: hoverScale,
                duration: 0.3,
                ease: "power2.out"
            });
        }
        if (colorShiftOnHover) {
            const overlay = element.querySelector(".color-overlay") as HTMLElement;
            if (overlay) gsap.to(overlay, { opacity: 0.3, duration: 0.3 });
        }
    };

    const handleMouseLeave = (id: string, element: HTMLElement) => {
        setHoveredId(null);
        if (scaleOnHover) {
            gsap.to(`[data-key="${id}"]`, {
                scale: 1,
                duration: 0.3,
                ease: "power2.out"
            });
        }
        if (colorShiftOnHover) {
            const overlay = element.querySelector(".color-overlay") as HTMLElement;
            if (overlay) gsap.to(overlay, { opacity: 0, duration: 0.3 });
        }
    };

    const handleItemClick = (item: Item) => {
        setSelectedItem(item);
        setIsModalOpen(true);
    };

    const handleModalClose = () => {
        setIsModalOpen(false);
        setSelectedItem(null);
    };

    return (
        <>
            <div ref={containerRef} className="relative w-full min-h-screen">
                {grid.map((item) => (
                    <div
                        key={item.id}
                        data-key={item.id}
                        className="absolute box-content"
                        style={{ willChange: "transform, width, height, opacity" }}
                        onClick={() => handleItemClick(item)}
                        onMouseEnter={(e) => handleMouseEnter(item.id, e.currentTarget)}
                        onMouseLeave={(e) => handleMouseLeave(item.id, e.currentTarget)}
                    >
                        <div
                            className="relative hover:cursor-pointer w-full h-full bg-cover bg-center rounded-[10px] shadow-[0px_10px_50px_-10px_rgba(0,0,0,0.2)] uppercase text-[10px] leading-[10px]"
                            style={{
                                backgroundImage: `url(${item.img})`,
                                filter: hoveredId === item.id ? "none" : "grayscale(100%)"
                            }}
                        >
                            {colorShiftOnHover && (
                                <div className="color-overlay absolute inset-0 rounded-[10px] bg-gradient-to-tr from-pink-500/50 to-sky-500/50 opacity-0 pointer-events-none" />
                            )}
                        </div>
                    </div>
                ))}
            </div>

            <Modal
                item={selectedItem}
                isOpen={isModalOpen}
                onClose={handleModalClose}
            />
        </>
    );
};

export default Masonry;