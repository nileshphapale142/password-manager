import { Loader2 } from "lucide-react"

export default function LoadingScreen() {
        return (
            <div className="min-h-screen bg-background flex items-center justify-center relative overflow-hidden">
                {/* Animated background gradient */}
                <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-accent/5 animate-pulse" />

                {/* Floating particles */}
                <div className="absolute inset-0 overflow-hidden">
                    <div
                        className="absolute top-1/4 left-1/4 w-2 h-2 bg-primary/20 rounded-full animate-bounce"
                        style={{ animationDelay: "0s", animationDuration: "2s" }}
                    />
                    <div
                        className="absolute top-1/3 right-1/4 w-1 h-1 bg-accent/30 rounded-full animate-bounce"
                        style={{ animationDelay: "0.5s", animationDuration: "2.5s" }}
                    />
                    <div
                        className="absolute bottom-1/3 left-1/3 w-1.5 h-1.5 bg-primary/15 rounded-full animate-bounce"
                        style={{ animationDelay: "1s", animationDuration: "3s" }}
                    />
                    <div
                        className="absolute bottom-1/4 right-1/3 w-1 h-1 bg-accent/25 rounded-full animate-bounce"
                        style={{ animationDelay: "1.5s", animationDuration: "2.2s" }}
                    />
                </div>

                {/* Main loading content */}
                <div className="relative z-10 flex flex-col items-center gap-6">
                    {/* Enhanced spinner with pulsing ring */}
                    <div className="relative">
                        <div className="absolute inset-0 w-16 h-16 border-2 border-primary/20 rounded-full animate-ping" />
                        <div className="relative w-12 h-12 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
                        <Loader2
                            className="absolute inset-0 m-auto h-6 w-6 text-primary animate-spin"
                            style={{ animationDirection: "reverse", animationDuration: "1.5s" }}
                        />
                    </div>

                    {/* Animated text with typewriter effect */}
                    <div className="flex flex-col items-center gap-2">
                        <div className="flex items-center gap-1 text-foreground font-medium">
                            <span className="animate-pulse">Loading session</span>
                            <span className="flex gap-1">
                                <span className="w-1 h-1 bg-primary rounded-full animate-bounce" style={{ animationDelay: "0s" }} />
                                <span className="w-1 h-1 bg-primary rounded-full animate-bounce" style={{ animationDelay: "0.2s" }} />
                                <span className="w-1 h-1 bg-primary rounded-full animate-bounce" style={{ animationDelay: "0.4s" }} />
                            </span>
                        </div>

                        {/* Progress bar */}
                        <div className="w-48 h-1 bg-muted rounded-full overflow-hidden">
                            <div
                                className="h-full bg-gradient-to-r from-primary to-accent rounded-full animate-pulse"
                                style={{
                                    animation: "loading-progress 2s ease-in-out infinite",
                                    width: "60%",
                                }}
                            />
                        </div>

                        <p className="text-sm text-muted-foreground animate-pulse">Please wait while we prepare your experience</p>
                    </div>
                </div>

                <style jsx>{`
          @keyframes loading-progress {
            0% { width: 0%; }
            50% { width: 70%; }
            100% { width: 60%; }
          }
        `}</style>
            </div>
        )
}