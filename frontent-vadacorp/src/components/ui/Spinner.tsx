'use client';

import { Ring2 } from 'ldrs/react';
import 'ldrs/react/Ring2.css';

type SpinnerProps = {
    fullScreen?: boolean;
};

export default function Spinner({ fullScreen = true }: SpinnerProps) {
    return (
        <div className={fullScreen ? 'min-h-screen flex items-center justify-center' : 'flex items-center justify-center py-10'}>
            <Ring2
                size="40"
                stroke="5"
                strokeLength="0.25"
                bgOpacity="0.1"
                speed="0.8"
                color="black"
            />
        </div>
    );
}
