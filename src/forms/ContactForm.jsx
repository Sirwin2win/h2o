
import React, { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { addMail } from "../features/mail/mailSlice";

const ContactForm = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    message: "",
  });

  const [submitting, setSubmitting] = useState(false);

  const { name, email, message } = formData;

  const { addStatus, error } = useSelector(
    (state) => state.mails
  );

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Submit contact form
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (submitting) return;

    if (!name.trim() || !email.trim() || !message.trim()) {
      alert("Please fill in all fields.");
      return;
    }

    const mailData = {
      name: name.trim(),
      email: email.trim(),
      message: message.trim(),
    };

    try {
      setSubmitting(true);

      const result = await dispatch(
        addMail(mailData)
      ).unwrap();

      alert(
        result.message || "Your message was sent successfully!"
      );

      setFormData({
        name: "",
        email: "",
        message: "",
      });

      navigate("/product");

    } catch (err) {
      console.error("Contact form error:", err);

      alert(
        err?.message ||
        err?.error ||
        (typeof err === "string" ? err : null) ||
        "Unable to send your message. Please try again."
      );

    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <form onSubmit={handleSubmit}>

        {/* Full Name */}
        <div className="mb-5">
          <input
            type="text"
            name="name"
            value={name}
            onChange={handleChange}
            placeholder="Full Name"
            required
            className="w-full px-4 py-3 border-2 placeholder:text-gray-800 dark:text-white rounded-md outline-none dark:placeholder:text-gray-200 dark:bg-gray-900 focus:ring-4 border-gray-300 focus:border-gray-600 ring-gray-100 dark:border-gray-600 dark:focus:border-white dark:ring-0"
          />
        </div>

        {/* Email */}
        <div className="mb-5">
          <label
            htmlFor="email_address"
            className="sr-only"
          >
            Email Address
          </label>

          <input
            id="email_address"
            type="email"
            name="email"
            value={email}
            onChange={handleChange}
            placeholder="Email Address"
            required
            className="w-full px-4 py-3 border-2 placeholder:text-gray-800 dark:text-white rounded-md outline-none dark:placeholder:text-gray-200 dark:bg-gray-900 focus:ring-4 border-gray-300 focus:border-gray-600 ring-gray-100 dark:border-gray-600 dark:focus:border-white dark:ring-0"
          />
        </div>

        {/* Message */}
        <div className="mb-3">
          <textarea
            name="message"
            value={message}
            onChange={handleChange}
            placeholder="Your Message"
            required
            rows="5"
            className="w-full px-4 py-3 border-2 placeholder:text-gray-800 dark:text-white dark:placeholder:text-gray-200 dark:bg-gray-900 rounded-md outline-none focus:ring-4 border-gray-300 focus:border-gray-600 ring-gray-100 dark:border-gray-600 dark:focus:border-white dark:ring-0"
          />
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={submitting}
          className="w-full py-4 font-semibold text-white transition-colors bg-blue-700 rounded-md hover:bg-blue-800 disabled:bg-gray-400 focus:outline-none focus:ring-offset-2 focus:ring focus:ring-gray-200 px-7"
        >
          {submitting ? "Sending..." : "Send Message"}
        </button>

        {addStatus === "failed" && (
          <p className="text-red-600 mt-3">
            {typeof error === "string"
              ? error
              : "Message could not be sent."}
          </p>
        )}

      </form>
    </div>
  );
};

export default ContactForm;
