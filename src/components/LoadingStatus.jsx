export default function LoadingStatus({ children, fullPage = false }) {
    const status = <span className="hopon-loading" role="status">
        <span className="hopon-spinner" aria-hidden="true" />{children}
    </span>;
    return fullPage ? <div className="passenger-loading">{status}</div> : status;
}
