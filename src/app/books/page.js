import BooksBlock from '@/components/booksBlock'
import {
    EditorialDivider,
    EditorialReveal,
    HeroStagger,
    HeroStaggerItem,
    HoverLift,
    StaggerGrid,
    StaggerItem,
} from '@/components/motionPrimitives'
import { getPublicBooks } from '@/lib/data/public/content'

export const dynamic = 'force-dynamic';

export default async function Books() {
    const books = await getPublicBooks();
    return (
        <div>
            <section className="pt-36 pb-16 px-9.25 md:pt-50 h-[80vh] bg-[url('/booksBg.jpg')] bg-cover bg-center flex flex-col gap-8 items-center bg-blend-overlay bg-black/80">
                <HeroStagger className="flex flex-col gap-8 items-center w-full">
                    <HeroStaggerItem y={12} className="hidden md:flex items-center gap-3">
                        <svg xmlns="http://www.w3.org/2000/svg" width="25" height="31" viewBox="0 0 25 31" fill="none">
                            <path d="M22.2188 7.875H16.3125V1.96875C16.3125 0.882167 15.4303 0 14.3438 0H9.84375C8.75717 0 7.875 0.882167 7.875 1.96875V7.875H1.96875C0.882167 7.875 0 8.75717 0 9.84375V14.3438C0 15.4303 0.882167 16.3125 1.96875 16.3125H7.875V28.9688C7.875 30.0553 8.75717 30.9375 9.84375 30.9375H14.3438C15.4303 30.9375 16.3125 30.0553 16.3125 28.9688V16.3125H22.2188C23.3053 16.3125 24.1875 15.4303 24.1875 14.3438V9.84375C24.1875 8.75717 23.3053 7.875 22.2188 7.875ZM22.5 14.3438C22.5 14.499 22.374 14.625 22.2188 14.625H15.4688C15.0031 14.625 14.625 15.0031 14.625 15.4688V28.9688C14.625 29.124 14.499 29.25 14.3438 29.25H9.84375C9.68852 29.25 9.5625 29.124 9.5625 28.9688V15.4688C9.5625 15.0031 9.18443 14.625 8.71875 14.625H1.96875C1.81352 14.625 1.6875 14.499 1.6875 14.3438V9.84375C1.6875 9.68852 1.81352 9.5625 1.96875 9.5625H8.71875C9.18443 9.5625 9.5625 9.18443 9.5625 8.71875V1.96875C9.5625 1.81352 9.68852 1.6875 9.84375 1.6875H14.3438C14.499 1.6875 14.625 1.81352 14.625 1.96875V8.71875C14.625 9.18443 15.0031 9.5625 15.4688 9.5625H22.2188C22.374 9.5625 22.5 9.68852 22.5 9.84375V14.3438Z" fill="white" />
                        </svg>
                    </HeroStaggerItem>

                    <HeroStaggerItem y={20} className="flex flex-col lg:max-w-[50%] gap-5">
                        <h1 className="text-[36px] md:text-[72px] text-white font-gambetta font-medium text-center tracking-[-2.4px]">Sacred Readings & Spiritual Growth</h1>

                        <p className="text-[#ffffff] italic text-[14px] md:text-[24px] font-light font-switzer text-center">
                            &quot;When we pray we speak to God; but when we read, God speaks to us.&quot; — St. Jerome
                        </p>
                    </HeroStaggerItem>
                </HeroStagger>
            </section>

            <section className=" bg-[#F5F1ED] py-8 md:py-[70px] md:px-[36px] px-6 flex flex-col gap-7">
                <EditorialReveal className="text-center flex flex-col gap-4.5 w-[90%] mx-auto">
                    <h2 className="text-[#2C2C2C] font-gambetta text-2xl md:text-[32px]">Featured Collections</h2>
                    <p className="text-[12px] md:text-[18px] font-switzer text-[#4A5565] leading-4.75 ">Find the Spiritual Wisdom you seek</p>
                    <EditorialDivider className="h-px bg-[#D4AF37] w-24 my-3 mx-auto" />
                </EditorialReveal>

                <StaggerGrid className="flex flex-col md:grid md:grid-cols-2 lg:grid lg:grid-cols-4 gap-6 md:gap-14">

                    {
                        books.map((book) => (
                            <StaggerItem key={book.id}>
                                <HoverLift>
                                    <BooksBlock title={book.title} author={book.author} price={`${book.currency} ${Number(book.price).toFixed(2)}`} img={book.coverImageUrl} link={book.purchaseUrl} route={`/books/${book.slug}`} />
                                </HoverLift>
                            </StaggerItem>
                        ))
                    }

                </StaggerGrid>
            </section>
        </div>
    )
}
