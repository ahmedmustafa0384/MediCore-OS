'use client';

import styles from './AboutSection.module.css';
import { useTranslation } from 'react-i18next';
import Image from 'next/image';

export default function AboutSection() {
    const { t } = useTranslation();

    const stats = [
        { number: '25K+', label: 'Happy Patients' },
        { number: '15+', label: 'Years Experience' },
        { number: '98%', label: 'Satisfaction Rate' },
        { number: '50+', label: 'Expert Doctors' },
    ];

    return (
        <section className={styles.section} id="about">
            <div className={styles.container}>
                <div className={styles.grid}>
                    {/* Left - Image with decorative elements */}
                    <div className={styles.imageSection}>
                        <div className={styles.imageWrapper}>
                            <div className={styles.imageBg}></div>
                            <div className={styles.imageFrame}>
                                <Image
                                    src={"/images/doctor.jpg"}
                                    width={400}
                                    height={450}
                                    alt='About our clinic'
                                    className={styles.mainImage}
                                />
                            </div>
                            <div className={styles.decorBall1}></div>
                            <div className={styles.decorBall2}></div>
                        </div>

                        {/* Stats Cards */}
                        <div className={styles.statsGrid}>
                            {stats.map((stat, idx) => (
                                <div key={idx} className={styles.statCard}>
                                    <div className={styles.statNumber}>{stat.number}</div>
                                    <div className={styles.statLabel}>{stat.label}</div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Right - Content */}
                    <div className={styles.contentSection}>
                        <div className={styles.badge}>About Us</div>
                        <h2 className={styles.title}>{t('about.title')}</h2>
                        <p className={styles.description}>{t('about.content')}</p>

                        <div className={styles.highlights}>
                            <div className={styles.highlight}>
                                <div className={styles.highlightIcon}>
                                    <span>🏆</span>
                                </div>
                                <div>
                                    <h4>Award-Winning</h4>
                                    <p>Recognized excellence in healthcare services</p>
                                </div>
                            </div>
                            <div className={styles.highlight}>
                                <div className={styles.highlightIcon}>
                                    <span>🔬</span>
                                </div>
                                <div>
                                    <h4>State-of-the-Art</h4>
                                    <p>Latest medical technology and equipment</p>
                                </div>
                            </div>
                            <div className={styles.highlight}>
                                <div className={styles.highlightIcon}>
                                    <span>👥</span>
                                </div>
                                <div>
                                    <h4>Expert Team</h4>
                                    <p>Board-certified physicians and specialists</p>
                                </div>
                            </div>
                            <div className={styles.highlight}>
                                <div className={styles.highlightIcon}>
                                    <span>💚</span>
                                </div>
                                <div>
                                    <h4>Patient Care</h4>
                                    <p>Compassionate 24/7 support and services</p>
                                </div>
                            </div>
                        </div>

                        <div className={styles.buttonGroup}>
                            <button className={styles.btnPrimary}>Schedule Appointment</button>
                            <button className={styles.btnSecondary}>Learn More</button>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}