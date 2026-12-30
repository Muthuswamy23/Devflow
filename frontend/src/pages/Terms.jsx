
import { Link } from "react-router-dom";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import "../styles/legal.css";

export default function Terms() {
  return (
    <main className="legal-page">
      <header className="legal-header">
        <Link to="/register" className="legal-back">
          <ArrowLeft size={18} /> Back to registration
        </Link>
        <Link to="/login" className="legal-brand">DevFlow</Link>
      </header>

      <article className="legal-content">
        <div className="legal-icon"><ShieldCheck size={28} /></div>
        <p className="legal-eyebrow">LEGAL DOCUMENT</p>
        <h1>Terms of Service</h1>
        <p className="legal-updated">Effective date: December 30, 2026</p>

        <p>
          Welcome to DevFlow. These Terms of Service explain the conditions
          under which you may access and use the DevFlow platform. By creating
          an account or using the service, you agree to these terms.
        </p>

        <section>
          <h2>1. About DevFlow</h2>
          <p>
            DevFlow is a project and team collaboration platform that helps
            users organize workspaces, projects, tasks, notes, team members
            and related files.
          </p>
        </section>

        <section>
          <h2>2. Account responsibilities</h2>
          <ul>
            <li>Provide accurate information when registering.</li>
            <li>Keep your login credentials confidential.</li>
            <li>Take responsibility for activity performed through your account.</li>
            <li>Notify us if you become aware of unauthorized account access.</li>
            <li>Do not create accounts using another person's identity without authorization.</li>
          </ul>
        </section>

        <section>
          <h2>3. Acceptable use</h2>
          <p>You agree not to:</p>
          <ul>
            <li>Use DevFlow for unlawful, fraudulent or harmful activities.</li>
            <li>Attempt to access another user's account or private workspace without permission.</li>
            <li>Upload malicious software or files intended to harm users or systems.</li>
            <li>Interfere with the security, availability or operation of the platform.</li>
            <li>Exploit vulnerabilities or attempt unauthorized access to the service.</li>
          </ul>
        </section>

        <section>
          <h2>4. User content and uploaded files</h2>
          <p>
            You retain responsibility for the content, information and files
            you create or upload. You must have the necessary rights and
            permissions to use and share that content.
          </p>
          <p>
            You grant DevFlow the limited permission necessary to store,
            process and display your content for providing the platform's
            functionality.
          </p>
        </section>

        <section>
          <h2>5. Workspace collaboration</h2>
          <p>
            Workspace owners and authorized members may have different
            permissions. You are responsible for understanding the access
            you grant to other members before sharing projects, tasks, notes
            or files.
          </p>
        </section>

        <section>
          <h2>6. Availability and service changes</h2>
          <p>
            We aim to keep DevFlow available and functional, but uninterrupted
            access is not guaranteed. Features may be modified, suspended or
            discontinued as the platform evolves.
          </p>
        </section>

        <section>
          <h2>7. Account suspension and termination</h2>
          <p>
            Access may be restricted or terminated if these terms are violated,
            if the platform is misused, or when necessary to protect users
            and the service.
          </p>
        </section>

        <section>
          <h2>8. Disclaimer and limitation</h2>
          <p>
            DevFlow is provided on an "as available" basis. To the extent
            permitted by applicable law, we do not guarantee that the service
            will always be error-free, uninterrupted or suitable for every
            particular purpose.
          </p>
          <p>
            Nothing in these terms excludes liability that cannot legally
            be excluded under applicable law.
          </p>
        </section>

        <section>
          <h2>9. Changes to these terms</h2>
          <p>
            These terms may be updated as DevFlow changes. When material
            changes are made, the updated version and effective date will
            be published on this page.
          </p>
        </section>

        <section>
          <h2>10. Contact</h2>
          <p>
            For questions about these terms, contact the DevFlow team through
            the contact channel published with the service.
          </p>
        </section>

        <footer className="legal-footer">
          <Link to="/privacy">Read our Privacy Policy</Link>
          <Link to="/register">Return to registration</Link>
        </footer>
      </article>
    </main>
  );
}
