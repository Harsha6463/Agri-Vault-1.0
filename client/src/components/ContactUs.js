
import React, { useState } from 'react';
import './Contact.css';
import { toast } from 'react-toastify';
import API from '../API';

import {
  FaMapMarkerAlt,
  FaPhoneAlt,
  FaEnvelope,
  FaArrowRight,
  FaHeadset,
  FaShieldAlt,
  FaClock
} from 'react-icons/fa';

const ContactUs = () => {
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!name || !email || !subject || !message) {
      toast.error("Please fill in all fields.");
      return;
    }

    try {
      const response = await API.post('/contactus/contact', {
        name,
        email,
        subject,
        message,
      });

      if (response.status === 201) {
        toast.success(
          "Message sent successfully! Please check your email for confirmation."
        );

        setName('');
        setEmail('');
        setSubject('');
        setMessage('');
      } else {
        toast.error(response.data.message || "Something went wrong.");
      }
    } catch (err) {
      console.error("Error sending message:", err);
      toast.error("Server error. Please try again later.");
    }
  };

  return (
    <div className="fc-contact-page">

      {/* Navbar */}
      <nav className="fc-contact-navbar">
        <div className="fc-brand">
          <div className="fc-brand-icon">F</div>
          <span>Farm<span>Connect</span></span>
        </div>

        <div className="fc-nav-links">
          <a href="/">Home</a>
          <a href="/about">About</a>
          <a href="/contact" className="active">Contact</a>
        </div>

        <a href="/login" className="fc-nav-button">
          Get Started <FaArrowRight />
        </a>
      </nav>

      {/* Hero */}
      <section className="fc-contact-hero">

        <div className="fc-hero-glow"></div>

        <div className="fc-hero-content">
          <span className="fc-eyebrow">
            <FaHeadset /> CUSTOMER SUPPORT
          </span>

          <h1>
            Let's start a
            <span> conversation.</span>
          </h1>

          <p>
            Have questions about FarmConnect? Our dedicated team is
            here to help you with every step of your journey.
          </p>

          <div className="fc-trust-line">
            <span><FaShieldAlt /> Secure communication</span>
            <span><FaClock /> Quick assistance</span>
          </div>
        </div>

        {/* Contact Layout */}
        <div className="fc-contact-layout">

          {/* Left Information */}
          <div className="fc-info-panel">

            <div className="fc-info-heading">
              <span className="fc-info-tag">GET IN TOUCH</span>
              <h2>We're always happy to help.</h2>
              <p>
                Reach out to our team through any of the following
                channels. We look forward to hearing from you.
              </p>
            </div>

            <div className="fc-contact-details">

              <div className="fc-detail-item">
                <div className="fc-detail-icon">
                  <FaMapMarkerAlt />
                </div>
                <div>
                  <small>OUR LOCATION</small>
                  <h4>Visit Our Office</h4>
                  <p>Plot-No:123-23, Cyber Towers,
                    Hi-Tech City, Hyderabad</p>
                </div>
              </div>

              <div className="fc-detail-item">
                <div className="fc-detail-icon">
                  <FaPhoneAlt />
                </div>
                <div>
                  <small>PHONE SUPPORT</small>
                  <h4>Call Our Team</h4>
                  <a href="tel:+919390034150">
                    +91 9390034150
                  </a>
                </div>
              </div>

              <div className="fc-detail-item">
                <div className="fc-detail-icon">
                  <FaEnvelope />
                </div>
                <div>
                  <small>EMAIL SUPPORT</small>
                  <h4>Send an Email</h4>
                  <a href="mailto:farmit@farmconnect.com">
                    farmit@farmconnect.com
                  </a>
                </div>
              </div>

            </div>

            <div className="fc-info-footer">
              <div className="fc-footer-icon">
                <FaShieldAlt />
              </div>
              <div>
                <strong>Your trust matters to us.</strong>
                <p>Your information is handled securely.</p>
              </div>
            </div>

            <div className="fc-decoration-circle"></div>

          </div>

          {/* Right Form */}
          <div className="fc-form-panel">

            <div className="fc-form-heading">
              <span className="fc-form-tag">CONTACT FORM</span>
              <h2>Send us a message</h2>
              <p>Fill in the details below and we'll get back to you.</p>
            </div>

            <form onSubmit={handleSubmit}>

              <div className="fc-input-row">

                <div className="fc-form-group">
                  <label htmlFor="name">
                    Full Name <span>*</span>
                  </label>
                  <input
                    type="text"
                    id="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter your full name"
                    required
                  />
                </div>

                <div className="fc-form-group">
                  <label htmlFor="email">
                    Email Address <span>*</span>
                  </label>
                  <input
                    type="email"
                    id="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email"
                    required
                  />
                </div>

              </div>

              <div className="fc-form-group">
                <label htmlFor="subject">
                  Subject <span>*</span>
                </label>
                <input
                  type="text"
                  id="subject"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="What is this regarding?"
                  required
                />
              </div>

              <div className="fc-form-group">
                <label htmlFor="message">
                  Your Message <span>*</span>
                </label>
                <textarea
                  id="message"
                  rows="5"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Write your message here..."
                  required
                />
              </div>

              <button type="submit" className="fc-submit-button">
                <span>Send Message</span>
                <FaArrowRight />
              </button>

              <div className="fc-form-security">
                <FaShieldAlt />
                Your information is safe and secure with us.
              </div>

            </form>

          </div>

        </div>

        <div className="fc-bottom-text">
          © {new Date().getFullYear()} FarmConnect. All rights reserved.
        </div>

      </section>

    </div>
  );
};

export default ContactUs;
