import { Link } from 'react-router-dom';

function NotFoundPage() {
  return (
    <div className="mx-auto max-w-md rounded-2xl border border-[#29292D] bg-[#171719] p-8 text-center">
      <p className="text-sm font-semibold text-[#A78BFA]">404</p>
      <h1 className="mt-2 text-xl font-semibold text-[#F5F5F5]">Page not found</h1>
      <p className="mt-2 text-sm text-[#9999A1]">
        The route you requested does not exist in this workspace.
      </p>
      <Link
        to="/dashboard"
        className="mt-5 inline-flex items-center justify-center rounded-lg bg-[#8B5CF6] px-4 py-2 text-sm font-medium text-[#F5F5F5] transition-colors hover:bg-[#A78BFA] hover:text-[#09090B]"
      >
        Back to overview
      </Link>
    </div>
  );
}

export default NotFoundPage;
