import { Mail } from "lucide-react";
import { NewsletterForm } from "./newsletter-form";

export function Newsletter() {
  return (
    <section id="newsletter" className="py-6 sm:py-12 md:py-16 relative overflow-hidden scroll-mt-20">
      {/* Background Gradient */}
      <div className="absolute inset-0 gradient-primary opacity-95"></div>
      <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4wNSI+PHBhdGggZD0iTTM2IDE2YzAtNi42MjcgNS4zNzMtMTIgMTItMTJzMTIgNS4zNzMgMTIgMTItNS4zNzMgMTIgMTItMTItNS4zNzMtMTItMTJ6bTAgMjhjMC02LjYyNyA1LjM3My0xMiAxMi0xMnMxMiA1LjM3MyAxMiAxMi0xMi01LjM3My0xMi0xMnoiLz48L2c+PC9nPjwvc3ZnPg==')] opacity-30"></div>

      <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <div className="inline-flex items-center justify-center w-10 h-10 sm:w-16 sm:h-16 bg-white/20 backdrop-blur-sm rounded-2xl mb-3 sm:mb-6 shadow-md">
          <Mail className="h-5 w-5 sm:h-8 sm:w-8 text-white" />
        </div>

        <h2 className="text-xl sm:text-3xl md:text-4xl font-extrabold text-white mb-2 sm:mb-4">
          Stay in the Loop
        </h2>
        <p className="text-xs sm:text-base text-white/90 mb-4 sm:mb-6 max-w-xl mx-auto leading-relaxed">
          Subscribe to our newsletter and be the first to know about new
          products, exclusive deals, and special offers delivered to your inbox.
        </p>

        <NewsletterForm variant="light" source="home-hero" />

        <p className="text-[10px] sm:text-xs text-white/70 mt-4">
          We respect your privacy. Unsubscribe at any time.
        </p>

        {/* Privacy note */}
        <div className="flex flex-wrap justify-center items-center gap-6 sm:gap-8 mt-6 sm:mt-10 pt-6 sm:pt-10 border-t border-white/20">
          <p className="text-xs sm:text-sm text-white/80 font-medium max-w-lg leading-relaxed">
            Product drops, vendor spotlights and marketplace promotions — shared
            occasionally, never often enough to be noise.
          </p>
        </div>
      </div>
    </section>
  );
}