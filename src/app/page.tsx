import CreateStreamForm from "@/components/CreateStreamForm";
import StreamList from "@/components/StreamList";
import FaucetButton from "@/components/FaucetButton";

const steps = [
  {
    number: "01",
    title: "Create Stream",
    description: "Lock tokens, set recipient and duration. Tokens are escrowed in the contract.",
  },
  {
    number: "02",
    title: "Continuous Flow",
    description:
      "ratePerSecond = deposit / duration tokens unlock each second, starting from the stream's start time.",
  },
  {
    number: "03",
    title: "Withdraw Anytime",
    description:
      "Recipient claims their earned balance whenever they want. Only withdrawable amount is available.",
  },
  {
    number: "04",
    title: "Cancel & Refund",
    description:
      "Sender cancels at any time. Both parties receive their pro-rata share of tokens instantly.",
  },
];

export default function Home() {
  return (
    <div className="min-h-screen bg-[#050508]">
      {/* Hero */}
      <section className="relative overflow-hidden">
        {/* Background glow */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              "radial-gradient(ellipse 80% 50% at 50% -20%, rgba(124,58,237,0.15) 0%, transparent 60%)",
          }}
        />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-28 text-center relative z-10">
          {/* Live badge */}
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-violet-500/10 border border-violet-500/20 text-violet-300 text-sm font-medium mb-8 animate-fade-in">
            <span className="w-2 h-2 rounded-full bg-violet-400 animate-pulse" />
            Streaming live on Base Sepolia
          </div>

          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold text-white leading-none tracking-tight animate-slide-up">
            Money Flows
            <br />
            <span className="bg-gradient-to-r from-violet-400 via-purple-400 to-fuchsia-400 bg-clip-text text-transparent">
              Continuously.
            </span>
          </h1>

          <p className="mt-6 text-lg sm:text-xl text-white/50 max-w-2xl mx-auto leading-relaxed animate-slide-up-delay">
            Create token streams that release every second. Recipients withdraw anytime.
            Senders cancel anytime.
          </p>

          {/* Feature chips */}
          <div className="flex flex-wrap gap-3 justify-center mt-8 animate-slide-up-delay-2">
            {[
              { icon: "⏱", label: "Per-second precision" },
              { icon: "✕", label: "Cancel anytime" },
              { icon: "↓", label: "Withdraw anytime" },
            ].map((chip) => (
              <div
                key={chip.label}
                className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 text-white/60 text-sm"
              >
                <span className="text-violet-400">{chip.icon}</span>
                {chip.label}
              </div>
            ))}
          </div>

          {/* Faucet inline */}
          <div className="flex justify-center mt-8 animate-slide-up-delay-3">
            <FaucetButton />
          </div>
        </div>
      </section>

      {/* Main content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-24 space-y-8">
        {/* Create Stream Form */}
        <CreateStreamForm />

        {/* Stream List */}
        <section>
          <h2 className="text-xl font-semibold text-white mb-5">Your Streams</h2>
          <StreamList />
        </section>

        {/* Protocol Mechanics */}
        <section className="mt-16 pt-16 border-t border-white/5">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-white">Protocol Mechanics</h2>
            <p className="text-white/40 mt-3 text-sm">How StreamX distributes tokens in real time</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {steps.map((step) => (
              <div
                key={step.number}
                className="rounded-2xl bg-white/[0.02] border border-white/10 p-6 hover:bg-white/[0.04] transition-colors"
              >
                <div className="text-4xl font-bold text-violet-500/30 mb-3 font-mono">
                  {step.number}
                </div>
                <h3 className="text-white font-semibold mb-2">{step.title}</h3>
                <p className="text-white/40 text-sm leading-relaxed">{step.description}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Footer */}
        <footer className="pt-8 border-t border-white/5 text-center text-white/20 text-xs">
          StreamX — Real-time Token Streaming Protocol on Base Sepolia
        </footer>
      </div>
    </div>
  );
}
