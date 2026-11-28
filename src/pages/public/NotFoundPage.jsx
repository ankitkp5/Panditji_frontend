import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <div className="empty">
      <h1>Yeh page nahi mila</h1>
      <p>Link galat ho sakta hai.</p>
      <Link className="btn btn-primary" to="/">Home par jayein</Link>
    </div>
  );
}
