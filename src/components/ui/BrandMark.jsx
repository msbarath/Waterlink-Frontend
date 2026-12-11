import clsx from 'clsx'

export function BrandMark({ size = 28, className }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={clsx('shrink-0', className)}
      aria-hidden="true"
    >
      <rect width="36" height="36" rx="10" className="fill-primary-600 dark:fill-primary-500" />
      <path
        d="M18 7.5C18 7.5 10.5 16.2 10.5 21.5C10.5 25.6421 13.8579 29 18 29C22.1421 29 25.5 25.6421 25.5 21.5C25.5 16.2 18 7.5 18 7.5Z"
        className="fill-white/95"
      />
      <path
        d="M13.5 22.2C14.7 23.6 16.4 24.3 18 24.3C19.6 24.3 21.3 23.6 22.5 22.2"
        stroke="#0d9488"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  )
}

export function WaveDivider({ className, flip = false }) {
  return (
    <svg
      viewBox="0 0 1440 72"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      preserveAspectRatio="none"
      aria-hidden="true"
      className={clsx('w-full h-10 sm:h-14 block', flip && 'rotate-180', className)}
    >
      <path
        d="M0 36C240 72 480 0 720 36C960 72 1200 0 1440 36V72H0V36Z"
        fill="currentColor"
      />
    </svg>
  )
}

export function WaterEmptyIllustration({ className }) {
  return (
    <svg
      width="96"
      height="96"
      viewBox="0 0 96 96"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={clsx('mx-auto', className)}
      aria-hidden="true"
    >
      <circle cx="48" cy="48" r="40" className="fill-primary-50 dark:fill-primary-900/30" />
      <path
        d="M48 22C48 22 31 41.5 31 53C31 62.3888 38.6112 70 48 70C57.3888 70 65 62.3888 65 53C65 41.5 48 22 48 22Z"
        className="fill-primary-100 stroke-primary-600 dark:fill-primary-800/40 dark:stroke-primary-400"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <path
        d="M39 54C41 57 44 58.5 48 58.5C52 58.5 55 57 57 54"
        className="stroke-teal-600 dark:stroke-teal-400"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
    </svg>
  )
}
