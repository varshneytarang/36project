import { reviews, type Review } from '../content/reviews'

export function Testimonials() {
  const permitted = reviews.filter((review) => review.permissionToPublish)
  if (permitted.length === 0) return null

  return (
    <section className="reviews reveal" aria-label="Client reviews">
      {permitted.map((review: Review) => (
        <blockquote className="testimonial-note" key={`${review.name}-${review.business}`}>
          <p>{review.quote}</p>
          <cite>{review.name}, {review.role}, {review.business}</cite>
        </blockquote>
      ))}
    </section>
  )
}
