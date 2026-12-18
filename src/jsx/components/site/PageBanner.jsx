export default function PageBanner({ subtitle, title }) {
  return (
    <div className="container-fluid bg-light py-5">
      <div className="container text-center py-4">
        <h4 className="text-primary">{subtitle}</h4>
        <h1 className="display-5 mb-0">{title}</h1>
      </div>
    </div>
  );
}