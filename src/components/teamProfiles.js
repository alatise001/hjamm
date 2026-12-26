import Image from 'next/image';

// Public leadership grid driven by visible TeamMember records.
export default function TeamProfiles({ profiles }) {
  return (
    <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3 md:gap-10 lg:gap-12">
      {profiles.map((profile) => (
        <article
          key={profile.id}
          className="mx-auto flex w-fit flex-col items-center gap-6"
        >
          <div className="relative size-[142px] overflow-hidden rounded-full bg-[#F5F1ED]">
            {profile.photoUrl ? (
              <Image
                src={profile.photoUrl}
                alt={profile.name}
                fill
                unoptimized
                className="object-cover"
              />
            ) : (
              <span className="flex h-full items-center justify-center font-gambetta text-4xl text-[#8B3A3A]">
                {profile.name.charAt(0)}
              </span>
            )}
          </div>
          <div className="flex flex-col items-center">
            <h2 className="font-gambetta text-[18px] font-bold tracking-[-0.24px] text-[#2C2C2C] lg:text-[24px]">
              {profile.name}
            </h2>
            <h3 className="text-[14px] font-bold uppercase tracking-[-0.18px] text-[#8B3A3A] lg:text-[18px]">
              {profile.title}
            </h3>
          </div>
        </article>
      ))}
    </div>
  );
}
