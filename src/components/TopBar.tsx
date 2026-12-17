import { Menu } from 'lucide-react';
import userIcon from '../assets/user-icon.svg';

interface TopBarProps {
  onOpenMobileMenu: () => void;
}

export function TopBar({ onOpenMobileMenu }: TopBarProps) {
  return (
    <header className="flex h-[80px] w-full shrink-0 items-center justify-between border-b border-[#e8e8e8] bg-white px-[1.25rem] lg:justify-end lg:pl-[1.5rem] lg:pr-[1.75rem]">
      <button
        type="button"
        onClick={onOpenMobileMenu}
        aria-label="Open navigation menu"
        className="flex size-[42px] items-center justify-center rounded-[10px] border border-[#e8e8e8] text-[#181818] hover:bg-[#fff9f2] lg:hidden"
      >
        <Menu className="size-[20px]" />
      </button>

      <div className="flex items-center">
        <div
          aria-label="Admin profile"
          className="flex size-[46px] shrink-0 items-center justify-center rounded-full bg-[#2424241a] sm:size-[52px]"
        >
          <img
            src={userIcon}
            alt="User account"
            className="size-[22px] sm:size-[24px]"
          />
        </div>
      </div>
    </header>
  );
}
