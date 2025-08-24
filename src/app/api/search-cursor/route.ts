// import { NextResponse } from "next/server";
// import { z } from "zod";
// import { searchWithCursor } from "@/lib/search";
// import { FiltersNormalized } from "@/types/es";


// export const runtime = "nodejs";
// export const dynamic = "force-dynamic"; // POST + body, don't RSC cache

// const Body = z.object({
//   size: z.number().int().min(1).max(100).default(24),
//   cursor: z
//     .tuple([z.union([z.number(), z.string()]), z.string()])
//     .nullable()
//     .optional(),
//   filters: z.object({
//     q: z.string().optional(),
//     databases: z.array(z.string()).optional(),
//     startDate: z.string().optional(),
//     endDate: z.string().optional(),
//     sort: z.enum(["newest", "oldest"]).optional(),
//   }),
// });

// export async function POST(req: Request) {
//   try {
//     const json = await req.json();
//     const { size, cursor, filters } = Body.parse(json);

//     const { items, nextCursor } = await searchWithCursor({
//       size,
//       cursor: cursor ?? null,
//       filters: (filters ?? {}) as FiltersNormalized,
//     });

//     const res = NextResponse.json({ items, nextCursor });
//     res.headers.set("Cache-Control", "s-maxage=60, stale-while-revalidate=300");
//     return res;
//   } catch (err: any) {
//     console.error(err);
//     return NextResponse.json(
//       { error: err.message ?? "Bad Request" },
//       { status: 400 }
//     );
//   }
// }
