import React from 'react';

interface LogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  variant?: 'icon' | 'text' | 'full';
  className?: string;
}

const Logo: React.FC<LogoProps> = ({ 
  size = 'md', 
  variant = 'full', 
  className = '' 
}) => {
  const sizeClasses = {
    sm: 'h-12',    // increased from h-8
    md: 'h-16',    // increased from h-12
    lg: 'h-24',    // increased from h-16
    xl: 'h-32'     // new extra large size
  };

  const maxWidthClasses = {
    sm: 'max-w-[240px]',    // increased from 160px
    md: 'max-w-[320px]',    // increased from 240px
    lg: 'max-w-[480px]',    // increased from 320px
    xl: 'max-w-[640px]'     // new extra large size
  };

  const textSizeClasses = {
    sm: 'text-2xl',    // increased from text-lg
    md: 'text-3xl',    // increased from text-2xl
    lg: 'text-5xl',    // increased from text-4xl
    xl: 'text-7xl'     // new extra large size
  };

  // Use rentalHub3.png as the main logo (transparent background, perfect for web)
  const iconOnly = (
    <img 
      src="/rentalHub3.png" 
      alt="RentalHub" 
      className={`${sizeClasses[size]} ${maxWidthClasses[size]} w-auto object-contain ${className}`}
    />
  );

  const textOnly = (
    <span className={`${textSizeClasses[size]} font-bold bg-gradient-to-r from-blue-600 to-blue-700 bg-clip-text text-transparent ${className}`}>
      RentalHub
    </span>
  );

  const fullLogo = (
    <div className={`flex items-center space-x-2 ${className}`}>
      <img 
        src="/rentalHub3.png" 
        alt="RentalHub" 
        className={`${sizeClasses[size]} ${maxWidthClasses[size]} w-auto object-contain`}
      />
    </div>
  );

  switch (variant) {
    case 'icon':
      return iconOnly;
    case 'text':
      return textOnly;
    case 'full':
    default:
      return fullLogo;
  }
};

export default Logo;
