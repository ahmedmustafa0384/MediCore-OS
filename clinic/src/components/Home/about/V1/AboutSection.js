'use client';

import styles from './AboutSection.module.css';
import { useTranslation } from 'react-i18next';
import Image from 'next/image';

export default function AboutSection() {
    const { t } = useTranslation();
    return (
        <section className={styles.section} id="about">
            <div className={styles.container}>
                <div className={styles.grid}>
                    {/* Left - Image */}
                    <div className={styles.imageContainer}>
                        <div className={styles.imagePlaceholder}>
                            <span><Image src={"/images/doctor.jpg"} width={200} height={200} alt='about image' /></span>
                        </div>
                    </div>

                    {/* Right - Content */}
                    <div className={styles.content}>
                        <h2 className={styles.title}>{t('about.title')}</h2>
                        <p className={styles.description}>{t('about.content')}</p>

                        <div className={styles.highlights}>
                            <div className={styles.highlight}>
                                <span className={styles.icon}>✓</span>
                                <span>Trusted by over 25,000 patients</span>
                            </div>
                            <div className={styles.highlight}>
                                <span className={styles.icon}>✓</span>
                                <span>15+ years of medical excellence</span>
                            </div>
                            <div className={styles.highlight}>
                                <span className={styles.icon}>✓</span>
                                <span>State-of-the-art facilities</span>
                            </div>
                            <div className={styles.highlight}>
                                <span className={styles.icon}>✓</span>
                                <span>Board-certified physicians</span>
                            </div>
                        </div>

                        <button className={styles.btn}>Learn More</button>
                    </div>
                </div>
            </div>
        </section>
    );
}