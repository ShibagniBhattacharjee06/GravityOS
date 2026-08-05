import { SignUp } from '@clerk/nextjs';

export default function SignUpPage() {
  return (
    <div className="min-h-screen bg-[#090a0f] flex items-center justify-center p-4">
      <div className="space-y-6 flex flex-col items-center">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-blue-600 flex items-center justify-center text-white font-extrabold text-lg shadow-lg">
            G
          </div>
          <span className="text-2xl font-extrabold text-white tracking-tight">GravityOS</span>
        </div>
        <SignUp
          appearance={{
            elements: {
              card: 'bg-slate-900/90 border border-slate-800 backdrop-blur-md shadow-2xl',
              headerTitle: 'text-white font-bold text-lg',
              headerSubtitle: 'text-slate-400 text-xs',
              formButtonPrimary: 'bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold',
              footerActionLink: 'text-blue-400 hover:text-blue-300',
            },
          }}
        />
      </div>
    </div>
  );
}
