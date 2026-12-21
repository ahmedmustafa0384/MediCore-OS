'use client';

import { useState } from 'react';
import styles from './ContactForm.module.css';
import { useTranslation } from 'react-i18next';
export default function ContactForm() {
    const { t } = useTranslation()
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        message: '',
    });
    const [status, setStatus] = useState(null);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setStatus('loading');

        try {
            // Simulate API call
            setTimeout(() => {
                setStatus('success');
                setFormData({ name: '', email: '', phone: '', message: '' });
                setTimeout(() => setStatus(null), 5000);
            }, 1000);
        } catch (error) {
            setStatus('error');
            setTimeout(() => setStatus(null), 5000);
        }
    };

    return (
        <section className={styles.section} id="contact">
            <div className={styles.container}>
                <div className={styles.grid}>
                    {/* Left - Info */}
                    <div className={styles.info}>
                        <h2>{t('contact.title')}</h2>
                        <p>{t('contact.subtitle')}</p>

                        <div className={styles.infoItems}>
                            <div className={styles.infoItem}>
                                <span className={styles.infoIcon}>📍</span>
                                <div>
                                    <h4>Address</h4>
                                    <p>{t('map.address')}</p>
                                </div>
                            </div>

                            <div className={styles.infoItem}>
                                <span className={styles.infoIcon}>📞</span>
                                <div>
                                    <h4>Phone</h4>
                                    <p>{t('map.phone')}</p>
                                </div>
                            </div>

                            <div className={styles.infoItem}>
                                <span className={styles.infoIcon}>📧</span>
                                <div>
                                    <h4>Email</h4>
                                    <p>{t('map.email')}</p>
                                </div>
                            </div>

                            <div className={styles.infoItem}>
                                <span className={styles.infoIcon}>🕐</span>
                                <div>
                                    <h4>Hours</h4>
                                    <p>{t('map.hours')}</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Right - Form */}
                    <form className={styles.form} onSubmit={handleSubmit}>
                        <div className={styles.formGroup}>
                            <label htmlFor="name">{t('contact.name')}</label>
                            <input
                                type="text"
                                id="name"
                                name="name"
                                value={formData.name}
                                onChange={handleChange}
                                required
                                placeholder="John Doe"
                            />
                        </div>

                        <div className={styles.formGroup}>
                            <label htmlFor="email">{t('contact.email')}</label>
                            <input
                                type="email"
                                id="email"
                                name="email"
                                value={formData.email}
                                onChange={handleChange}
                                required
                                placeholder="john@example.com"
                            />
                        </div>

                        <div className={styles.formGroup}>
                            <label htmlFor="phone">{t('contact.phone')}</label>
                            <input
                                type="tel"
                                id="phone"
                                name="phone"
                                value={formData.phone}
                                onChange={handleChange}
                                required
                                placeholder="+1 (555) 123-4567"
                            />
                        </div>

                        <div className={styles.formGroup}>
                            <label htmlFor="message">{t('contact.message')}</label>
                            <textarea
                                id="message"
                                name="message"
                                value={formData.message}
                                onChange={handleChange}
                                required
                                rows="5"
                                placeholder="Your message here..."
                            ></textarea>
                        </div>

                        {status === 'success' && (
                            <div className={styles.successMessage}>
                                ✓ {t('contact.success')}
                            </div>
                        )}

                        {status === 'error' && (
                            <div className={styles.errorMessage}>
                                ✕ {t('contact.error')}
                            </div>
                        )}

                        <button type="submit" className={styles.submitBtn}>
                            {status === 'loading' ? 'Sending...' : t('contact.submit')}
                        </button>
                    </form>
                </div>
            </div>
        </section>
    );
}