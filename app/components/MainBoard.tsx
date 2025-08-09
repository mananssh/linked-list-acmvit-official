"use client";

import React, { useEffect, useState } from "react";
import Masonry from "./Masonry";
import { getAllEvents } from "@/lib/actions/events";
import { SignOut } from "./SignOut";

interface Item {
    id: string;
    img: string;
    height: number;
    title: string
    description: string
    mainCharacterId: string
    sideCharacterIds?: string[]
    eventDate?: Date
    location?: string
    eventType?: string
    mood?: string
    impactLevel?: number
    images?: string[]
    tags?: string[]
    isFeatured?: boolean
}

export default function MainBoard() {
    const [events, setEvents] = useState<any[]>([]);
    const [items, setItems] = useState<Item[]>([]);

    useEffect(() => {
        const fetchEvents = async () => {
            const events = await getAllEvents();
            setEvents(events);

            // Transform events to items format
            const itemsData = events.map((event: any) => {
                // Pick a random image from mainCharacter.profileImages, or fallback
                let img = "https://picsum.photos/seed/default/600/900?grayscale";
                if (
                    event.mainCharacter &&
                    Array.isArray(event.mainCharacter.profileImages) &&
                    event.mainCharacter.profileImages.length > 0
                ) {
                    const imgs = event.mainCharacter.profileImages;
                    img = imgs[Math.floor(Math.random() * imgs.length)];
                }
                /// Random height, rounded to nearest 100 between 300 and 700
                const height = Math.round((Math.random() * 4 + 3)) * 100;

                return {
                    id: event.id?.toString() ?? "",
                    img,
                    height,
                    ...event
                };
            });
            setItems(itemsData);
            console.log("Items:", itemsData);
        };
        fetchEvents();
    }, []);

    return (
        <div className="flex flex-col h-screen">
            <div className="fixed top-2 right-2 z-10">
                <SignOut />
            </div>
            <Masonry
                items={items}
                ease="power3.out"
                duration={3}
                stagger={0.05}
                animateFrom="bottom"
                scaleOnHover={true}
                hoverScale={0.95}
                blurToFocus={true}
                colorShiftOnHover={true}
            />
        </div>
    );
}