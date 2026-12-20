import type { Slide, Background } from '@/types/slide.js';
import styles from './SlideThumbnail.module.css';

function getBackgroundStyle(background: Background): React.CSSProperties {
    if (!background) return { backgroundColor: '#ffffff'};

    switch (background.type) {
        case 'color':
            return { backgroundColor: background.color };
        case 'image':
            return {
                backgroundImage: `url(${background.src})`,
                backgroundPosition: 'center',
                backgroundSize: 'cover',
                backgroundRepeat: 'no-repeat'
            };
        case 'gradient': {
            const colors = background.colors?.length ? background.colors : ['#ffffff', '#ffffff'];
            if ((background.gradientType ?? 'linear') === 'radial') {
                return { backgroundImage: `radial-gradient(circle, ${colors.join(', ')})` };
            }
            return { backgroundImage: `linear-gradient(${background.angle ?? 90}deg, ${colors.join(', ')})` };
        }
    }
}

function SlideThumbnail({ slide }: { slide: Slide}) {
    return (
        <div className={styles.thumbnail}>
            <div className={styles.slide} style={getBackgroundStyle(slide.background)}>
                {slide.slideObjects.map((obj) => {
                    const position: React.CSSProperties = {
                        left: `${(obj.x / 960) * 100}%`,
                        top: `${(obj.y / 540) * 100}%`,
                        width: `${(obj.width / 960) * 100}%`,
                        height: `${(obj.height / 540) * 100}%`
                    };

                    if (obj.type === 'text') {
                        return (
                            <div
                                key={obj.id}
                                className={styles.text}
                                style={{
                                    ...position,
                                    fontFamily: obj.fontFamily,
                                    fontSize: `${Math.max(3, obj.fontSize * 0.2)}px`,
                                    color: obj.fontColor
                                }}
                            >
                                {obj.text}
                            </div>
                        );
                    }

                    return <img key={obj.id} src={obj.src} alt="" className={styles.image} style={position} />;
                })}
            </div>
        </div>
    );
}

export { SlideThumbnail };