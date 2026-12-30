
import { Link } from "react-router-dom";
import { ArrowLeft, LockKeyhole } from "lucide-react";
import "../styles/legal.css";

export default function Privacy() {
  return (
    <main className="legal-page">
      <header className="legal-header">
        <Link to="/register" className="legal-back">
          <ArrowLeft size={18} /> Back to registration
        </Link>
        <Link to="/login" className="legal-brand">DevFlow</Link>
      </header>

      <article className="legal-content">
        <div className="legal-icon"><LockKeyhole size={28} /></div>
        <p className="legal-eyebrow">LEGAL DOCUMENT</p>
        <h1>Privacy Policy</h1>
        <p className="legal-updated">Effective date: December 30, 2026</p>

        <p>
          This Privacy Policy explains how DevFlow collects, uses, stores
          and protects information when you use our platform.
        </p>

        <section>
          <h2>1. Information we collect</h2>
          <p>Depending on how you use DevFlow, we may process:</p>
          <ul>
            <li>
              <strong>Account information:</strong> name, email address and
              authentication-related information.
            </li>
            <li>
              <strong>Workspace information:</strong> workspace names,
              membership details and collaboration permissions.
            </li>
            <li>
              <strong>Project information:</strong> project details, tasks,
              priorities, statuses, comments and notes.
            </li>
            <li>
              <strong>Uploaded content:</strong> files and documents you
              choose to upload.
            </li>
            <li>
              <strong>Technical information:</strong> information needed
              to operate, secure and troubleshoot the service.
            </li>
          </ul>
        </section>

        <section>
          <h2>2. How we use information</h2>
          <p>We use information to:</p>
          <ul>
            <li>Create and manage user accounts.</li>
            <li>Provide workspace, project and task collaboration.</li>
            <li>Store and retrieve user-created content and files.</li>
            <li>Send account-related emails, including password reset messages.</li>
            <li>Protect accounts and investigate suspicious activity.</li>
            <li>Maintain and improve platform reliability and functionality.</li>
          </ul>
        </section>

        <section>
          <h2>3. Data storage and service providers</h2>
          <p>
            DevFlow uses third-party infrastructure providers to operate
            the platform. These may include:
          </p>
          <ul>
            <li><strong>MongoDB Atlas:</strong> database storage.</li>
            <li><strong>Cloudinary:</strong> file storage and delivery.</li>
            <li><strong>Resend:</strong> transactional email delivery.</li>
            <li><strong>Render:</strong> backend application hosting.</li>
            <li><strong>Vercel:</strong> frontend application hosting.</li>
          </ul>
          <p>
            These providers process information as necessary to deliver
            their services and are subject to their respective terms
            and privacy practices.
          </p>
        </section>

        <section>
          <h2>4. Password and account security</h2>
          <p>
            Passwords are stored using password hashing rather than
            plain-text storage. Authentication tokens and password
            reset mechanisms are used to help protect accounts.
          </p>
          <p>
            No online service can guarantee absolute security. You should
            use a strong, unique password and protect your credentials.
          </p>
        </section>

        <section>
          <h2>5. Information sharing</h2>
          <p>
            We do not sell personal information. Information may be processed
            by infrastructure providers as described above, or disclosed
            when required by applicable law or necessary to protect the
            security and rights of users and the service.
          </p>
          <p>
            Information you share within a workspace may be visible to
            members who have permission to access that workspace.
          </p>
        </section>

        <section>
          <h2>6. Data retention and deletion</h2>
          <p>
            Information is retained as necessary to provide the service,
            maintain security, comply with applicable obligations and
            resolve disputes. Retention periods may vary depending on
            the type of information.
          </p>
          <p>
            If you want to request access to, correction of or deletion
            of your personal information, contact the DevFlow team.
          </p>
        </section>

        <section>
          <h2>7. Your privacy rights</h2>
          <p>
            Depending on applicable law, you may have rights to access,
            correct, erase or restrict the processing of your personal
            information. Requests can be submitted through the contact
            channel published with the service.
          </p>
        </section>

        <section>
          <h2>8. Children's privacy</h2>
          <p>
            DevFlow is not intended to be directed at children who cannot
            legally consent to the processing of their personal information.
            We do not knowingly collect such information.
          </p>
        </section>

        <section>
          <h2>9. Changes to this policy</h2>
          <p>
            We may update this policy when our practices or legal
            requirements change. The updated version and effective date
            will be published on this page.
          </p>
        </section>

        <section>
          <h2>10. Contact</h2>
          <p>
            For privacy-related questions or requests, contact the
            DevFlow team through the contact channel published with
            the service.
          </p>
        </section>

        <footer className="legal-footer">
          <Link to="/terms">Read our Terms of Service</Link>
          <Link to="/register">Return to registration</Link>
        </footer>
      </article>
    </main>
  );
}
