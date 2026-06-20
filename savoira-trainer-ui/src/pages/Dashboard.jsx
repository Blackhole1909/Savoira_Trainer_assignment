import { useEffect, useState } from "react";
import PortalLayout from "../layouts/PortalLayout";
import { getMe } from "../api/trainer";
import { getInvoices } from "../api/invoices";
import { getAvailability } from "../api/availability";

export default function Dashboard() {
  const [trainer, setTrainer] = useState(null);
  const [invoices, setInvoices] = useState([]);
  const [availability, setAvailability] = useState([]);

  useEffect(() => {
    async function loadData() {
      try {
        const month = new Date()
          .toISOString()
          .slice(0, 7);

        const [
          trainerData,
          invoiceData,
          availabilityData
        ] = await Promise.all([
          getMe(),
          getInvoices(),
          getAvailability(month),
        ]);

        setTrainer(trainerData);
        setInvoices(invoiceData);
        setAvailability(availabilityData);
      } catch (error) {
        console.error(error);
      }
    }

    loadData();

    function handleInvoicesChanged(e) {
      if (e?.detail) setInvoices(e.detail);
    }

    window.addEventListener('invoices:changed', handleInvoicesChanged);

    return () => {
      window.removeEventListener('invoices:changed', handleInvoicesChanged);
    };
  }, []);

  const profileStrength =
    trainer?.profile_pct ?? 0;

  const invoiceCount = invoices.length;

  const openCount = availability.filter(
    (item) => item.status === "open"
  ).length;

  const bookedCount = availability.filter(
    (item) => item.status === "booked"
  ).length;

  const tentativeCount = availability.filter(
    (item) => item.status === "tentative"
  ).length;

  return (
    <PortalLayout>
      <section className="section">
        <div className="page-header">
          <div className="page-header__main">
            <h1 className="page-header__title">
              Welcome back,{" "}
              {trainer?.first_name || "Trainer"}
            </h1>

            <p className="page-header__subtitle">
              Here is what is happening with your
              training engagements.
            </p>
          </div>
        </div>

        {/* TOP STATS */}

        <div className="dashboard-stats-grid">

          <div className="card stat-card profile-strength-card">
            <p className="stat-card__title">
              Profile Strength
            </p>

            <div className="profile-circle">
              <svg viewBox="0 0 120 120">
                <circle
                  className="profile-circle-bg"
                  cx="60"
                  cy="60"
                  r="52"
                />

                <circle
                  className="profile-circle-fill"
                  cx="60"
                  cy="60"
                  r="52"
                  strokeDasharray={327}
                  strokeDashoffset={
                    327 -
                    (profileStrength / 100) * 327
                  }
                />
              </svg>

              <div className="profile-circle-value">
                {profileStrength}%
              </div>
            </div>

            <p className="stat-card__sub">
              Complete your profile to unlock
              more opportunities.
            </p>
          </div>

          <div className="card stat-card stat-card--icon">
            <div className="stat-icon">📅</div>

            <p className="stat-card__title">
              Open Days
            </p>

            <h3 className="stat-card__value">
              {openCount}
            </h3>

            <p className="stat-card__sub">
              Available this month
            </p>
          </div>

          <div className="card stat-card stat-card--icon">
            <div className="stat-icon">💰</div>

            <p className="stat-card__title">
              Invoices
            </p>

            <h3 className="stat-card__value">
              {invoiceCount}
            </h3>

            <p className="stat-card__sub">
              Total invoices
            </p>
          </div>

          <div className="card stat-card stat-card--icon">
            <div className="stat-icon">📚</div>

            <p className="stat-card__title">
              Booked Days
            </p>

            <h3 className="stat-card__value">
              {bookedCount}
            </h3>

            <p className="stat-card__sub">
              Training commitments
            </p>
          </div>

        </div>

        {/* MIDDLE SECTION */}

        <div className="dashboard-columns-grid">
          <div className="card">
            <div className="profile-section__header">
              <div>
                <h3 className="profile-section__title">
                  Upcoming Engagements
                </h3>

                <p className="profile-section__subtitle">
                  Scheduled training work and
                  client delivery modes.
                </p>
              </div>
            </div>

            <p className="text-card-body">
              Engagement data will appear
              here once the backend endpoint
              is available.
            </p>
          </div>

          <div className="card">
            <div className="profile-section__header">
              <div>
                <h3 className="profile-section__title">
                  Recent Applications
                </h3>

                <p className="profile-section__subtitle">
                  Recently submitted
                  opportunities awaiting
                  review.
                </p>
              </div>
            </div>

            <p className="text-card-body">
              Application data will appear
              here once the backend endpoint
              is available.
            </p>
          </div>
        </div>

        {/* MONTH GLANCE */}

        <div className="card month-glance-card">
          <h3 className="profile-section__title">
            This Month at a Glance
          </h3>

          <div className="dashboard-glance-grid">

            <div className="dashboard-glance-item">
              <div className="month-glance-number month-glance-number--success">
                {openCount}
              </div>

              <p className="stat-card__sub">
                Open Days
              </p>
            </div>

            <div className="dashboard-glance-item">
              <div className="month-glance-number month-glance-number--danger">
                {bookedCount}
              </div>

              <p className="stat-card__sub">
                Booked Days
              </p>
            </div>

            <div className="dashboard-glance-item">
              <div className="month-glance-number month-glance-number--warning">
                {tentativeCount}
              </div>

              <p className="stat-card__sub">
                Tentative Days
              </p>
            </div>

          </div>
        </div>
      </section>
    </PortalLayout>
  );
}