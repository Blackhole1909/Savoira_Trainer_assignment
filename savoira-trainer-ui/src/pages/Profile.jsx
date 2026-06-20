import { useEffect, useState } from "react";
import PortalLayout from "../layouts/PortalLayout";
import {
  getMe,
  uploadAvatar
} from "../api/trainer";

const API_BASE_URL =
  "http://localhost:8000";

export default function Profile() {

  const [trainer, setTrainer] =
    useState(null);

  useEffect(() => {

    async function loadProfile() {

      try {

        const me =
          await getMe();

        setTrainer(me);

      } catch (error) {

        console.error(error);

      }
    }

    loadProfile();

  }, []);

  const handleAvatarUpload = async (
    event
  ) => {

    const file =
      event.target.files?.[0];

    if (!file) return;

    try {

      const formData =
        new FormData();

      formData.append(
        "file",
        file
      );

      const response =
        await uploadAvatar(
          formData
        );

      setTrainer(
        (prev) => ({
          ...prev,
          avatar_url:
            response.avatar_url
        })
      );

    } catch (error) {

      console.error(error);

    }
  };

  if (!trainer) {

    return (
      <PortalLayout>
        <p>Loading profile...</p>
      </PortalLayout>
    );
  }

  return (
    <PortalLayout>

      <section className="section">

        <div className="page-header">

          <div className="page-header__main">

            <h1 className="page-header__title">
              Trainer Profile
            </h1>

            <p className="page-header__subtitle">
              Review and manage the core identity,
              professional details and competencies
              that make your profile stand out.
            </p>

          </div>

          <div className="profile-strength">

            <div className="profile-strength__top">

              <div>

                <p className="profile-strength__title">
                  Profile Strength
                </p>

                <p className="text-card-body">
                  How complete your profile is
                  based on verified fields.
                </p>

              </div>

              <span className="profile-strength__score">
                {trainer.profile_pct || 0}%
              </span>

            </div>

            <div className="progress-track">

              <div
                className="progress-fill"
                style={{
                  width:
                    `${trainer.profile_pct || 0}%`
                }}
              />

            </div>

            <div className="legend-strip">
              <span className="legend-pill legend-pill--primary" />
              <span className="legend-pill legend-pill--secondary" />
              <span className="legend-pill legend-pill--accent" />
            </div>

          </div>

        </div>

        <div className="profile-layout">

          <aside className="profile-sidebar card profile-summary-card">

            <div className="profile-avatar-wrapper">

              <img
                src={
                  trainer.avatar_url
                    ? `${API_BASE_URL}${trainer.avatar_url}`
                    : "/default-avatar.png"
                }
                alt="Profile"
                className="profile-avatar"
              />

              <label className="profile-avatar-upload">

                📷

                <input
                  type="file"
                  accept="image/*"
                  hidden
                  onChange={
                    handleAvatarUpload
                  }
                />

              </label>

            </div>

            <div>

              <h2 className="profile-summary-name">
                {trainer.first_name}{" "}
                {trainer.last_name}
              </h2>

              <p className="profile-summary-role">
                {trainer.tagline ||
                  "Independent Trainer"}
              </p>

              <p className="profile-summary-location">
                {trainer.city || "City"},{" "}
                {trainer.state || "State"}
              </p>

            </div>

            <div className="profile-summary-tags">

              <span className="chip chip--ghost">
                Email
              </span>

              <span className="chip chip--ghost">
                {trainer.email}
              </span>

            </div>

          </aside>

          <main className="profile-main">

            <section className="profile-section">

              <div className="profile-section__header">

                <div>

                  <h3 className="profile-section__title">
                    1 Core Identity
                  </h3>

                  <p className="profile-section__subtitle">
                    The essential contact and
                    identity details.
                  </p>

                </div>

              </div>

              <div className="profile-field-grid">

                <div className="profile-field">
                  <span className="profile-field__label">
                    First Name
                  </span>
                  <span className="profile-field__value">
                    {trainer.first_name}
                  </span>
                </div>

                <div className="profile-field">
                  <span className="profile-field__label">
                    Last Name
                  </span>
                  <span className="profile-field__value">
                    {trainer.last_name}
                  </span>
                </div>

                <div className="profile-field">
                  <span className="profile-field__label">
                    Email
                  </span>
                  <span className="profile-field__value">
                    {trainer.email}
                  </span>
                </div>

                <div className="profile-field">
                  <span className="profile-field__label">
                    Phone
                  </span>
                  <span className="profile-field__value">
                    {trainer.phone || "—"}
                  </span>
                </div>

                <div className="profile-field">
                  <span className="profile-field__label">
                    City
                  </span>
                  <span className="profile-field__value">
                    {trainer.city || "—"}
                  </span>
                </div>

                <div className="profile-field">
                  <span className="profile-field__label">
                    State
                  </span>
                  <span className="profile-field__value">
                    {trainer.state || "—"}
                  </span>
                </div>

              </div>

            </section>

            <section className="profile-section">

              <div className="profile-section__header">

                <div>

                  <h3 className="profile-section__title">
                    2 Professional Details
                  </h3>

                  <p className="profile-section__subtitle">
                    A snapshot of your current
                    work and pricing profile.
                  </p>

                </div>

              </div>

              <div className="profile-field-grid">

                <div className="profile-field profile-field--full">

                  <span className="profile-field__label">
                    Tagline
                  </span>

                  <span className="profile-field__value">
                    {trainer.tagline || "—"}
                  </span>

                </div>

                <div className="profile-field">

                  <span className="profile-field__label">
                    Daily Rate
                  </span>

                  <span className="profile-field__value">
                    ₹{trainer.daily_rate || "—"}
                  </span>

                </div>

                <div className="profile-field profile-field--full">

                  <span className="profile-field__label">
                    Bio
                  </span>

                  <span className="profile-field__value">
                    {trainer.bio || "—"}
                  </span>

                </div>

                <div className="profile-field profile-field--full">

                  <span className="profile-field__label">
                    Primary Domain
                  </span>

                  <span className="profile-field__value">
                    {trainer.primary_domain || "—"}
                  </span>

                </div>

              </div>

            </section>

            <section className="profile-section">

              <div className="profile-section__header">

                <div>

                  <h3 className="profile-section__title">
                    3 Competencies
                  </h3>

                  <p className="profile-section__subtitle">
                    Key skills and specialisms
                    associated with this profile.
                  </p>

                </div>

                <button className="btn btn-ghost profile-competency-add">
                  + Add
                </button>

              </div>

              <div className="profile-competencies">

                {(trainer.competencies || [])
                  .map((competency) => (

                    <span
                      key={
                        competency.id ||
                        competency
                      }
                      className="profile-competency"
                    >
                      {
                        competency.name ||
                        competency
                      }
                    </span>

                  ))}

              </div>

            </section>

          </main>

        </div>

      </section>

    </PortalLayout>
  );
}