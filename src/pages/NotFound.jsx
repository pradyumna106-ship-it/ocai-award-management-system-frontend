import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="grid min-h-[70vh] place-items-center px-5 text-center">
      <div>
        <p className="font-display text-8xl text-[#5B1735]/15">404</p>
        <h1 className="mt-2 font-display text-4xl text-[#35101f]">This page could not be found.</h1>
        <Link className="btn-primary mt-7" to="/">
          Return home
        </Link>
      </div>
    </div>
  );
}
