// Public testimonials grid; accepts only already-approved records.
export default function TestimonialsGrid({ testimonials }) {
  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 md:gap-12">
      {testimonials.map((testimonial, index) => (
        <article
          key={testimonial.id}
          className={`flex flex-col gap-8 rounded-[10px] bg-[#F5F1EDA1] p-5 lg:gap-16 lg:p-10 ${
            index === 0
              ? 'rounded-[80px_10px_10px_10px]'
              : index === 2
                ? 'rounded-[10px_10px_80px_10px]'
                : ''
          }`}
        >
          <p className="font-switzer text-[12px] italic text-[#2C2C2C] lg:text-[18px] lg:leading-6.5">
            &quot;{testimonial.quote}&quot;
          </p>
          <div className="font-switzer">
            <h3 className="font-switzer text-[14px] font-bold text-[#2C2C2C] lg:text-[18px]">
              {testimonial.authorName}
            </h3>
            <p className="text-[10px] font-bold uppercase tracking-[1.2px] text-[#D4AF37] lg:text-[12px]">
              {testimonial.authorRole || 'Ministry Member'}
            </p>
          </div>
        </article>
      ))}
    </div>
  );
}
