'use client';

import styles from './Footer.module.css';
import { useTranslation } from 'react-i18next';

export default function Footer() {
    const { t } = useTranslation();
    return (
        <footer className={styles.footer}>
            <div className={styles.container}>
                <div className={styles.grid}>
                    {/* Brand */}
                    <div className={styles.section}>
                        <h3 className={styles.brandName}>⚕️ MedClinic</h3>
                        <p>
                            Providing exceptional healthcare services with compassion and
                            expertise.
                        </p>
                        <div className={styles.socials}>
                            <a href="#" title="Facebook">
                                f
                            </a>
                            <a href="#" title="Twitter">
                                𝕏
                            </a>
                            <a href="#" title="LinkedIn">
                                in
                            </a>
                            <a href="#" title="Instagram">
                                📷
                            </a>
                        </div>
                    </div>

                    {/* Quick Links */}
                    <div className={styles.section}>
                        <h4>Quick Links</h4>
                        <ul>
                            <li>
                                <a href="#home">{t('navbar.home')}</a>
                            </li>
                            <li>
                                <a href="#services">{t('navbar.services')}</a>
                            </li>
                            <li>
                                <a href="#about">{t('navbar.about')}</a>
                            </li>
                            <li>
                                <a href="#contact">{t('navbar.contact')}</a>
                            </li>
                        </ul>
                    </div>

                    {/* Services */}
                    <div className={styles.section}>
                        <h4>Services</h4>
                        <ul>
                            <li>
                                <a href="#">{t('services.general')}</a>
                            </li>
                            <li>
                                <a href="#">{t('services.cardiology')}</a>
                            </li>
                            <li>
                                <a href="#">{t('services.dentistry')}</a>
                            </li>
                            <li>
                                <a href="#">{t('services.emergency')}</a>
                            </li>
                        </ul>
                    </div>

                    {/* Contact */}
                    <div className={styles.section}>
                        <h4>Contact</h4>
                        <p>
                            <strong>Phone:</strong>
                            <br />
                            {t('map.phone')}
                        </p>
                        <p>
                            <strong>Email:</strong>
                            <br />
                            {t('map.email')}
                        </p>
                    </div>
                </div>

                {/* Bottom */}
                <div className={styles.bottom}>
                    <p>
                        &copy; 2024 MedClinic. {t('footer.rights')} |
                        <a href="#"> {t('footer.privacy')}</a> |
                        <a href="#"> {t('footer.terms')}</a>
                    </p>
                </div>
            </div>
        </footer>
    );
}