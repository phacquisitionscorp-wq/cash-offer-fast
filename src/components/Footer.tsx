import { Link } from "react-router-dom";

const Footer = () => {
  return (
    <footer className="py-10 px-4 border-t gold-border bg-card">
      <div className="container mx-auto max-w-5xl text-center space-y-3">
        <p className="font-display text-lg font-semibold text-primary">PH Acquisitions Corp</p>
        <p className="text-muted-foreground text-sm">Residential & Commercial Real Estate</p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center text-sm text-muted-foreground">
          <a href="tel:+15166538675" className="hover:text-primary transition-colors">
            +1 (516) 653-8675
          </a>
          <a href="mailto:PHacquisitionscorp@gmail.com" className="hover:text-primary transition-colors">
            PHacquisitionscorp@gmail.com
          </a>
        </div>
        <div className="pt-2 flex flex-col sm:flex-row gap-3 justify-center">
          <Link
            to="/jv"
            className="text-xs text-muted-foreground hover:text-primary transition-colors"
          >
            Partner With Us (JV Opportunities)
          </Link>
          <Link
            to="/investors"
            className="text-xs text-muted-foreground hover:text-primary transition-colors"
          >
            For Investors
          </Link>
        </div>
        <p className="text-muted-foreground text-xs pt-4">
          © 2026 PH Acquisitions Corp. All rights reserved.
        </p>
      </div>
    </footer>
  );
};

export default Footer;
