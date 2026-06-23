const LoadingSkeleton = () => {
    return (
        <div className="animate-pulse">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                {[...Array(4)].map((_, i) => (
                    <div key={i} className="bg-gray-200 rounded-lg h-24" />
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
                <div className="bg-gray-200 rounded-lg h-64" />
                <div className="bg-gray-200 rounded-lg h-64" />
            </div>
        </div>
    )
}

export default LoadingSkeleton