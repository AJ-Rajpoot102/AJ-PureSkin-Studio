
// /* eslint-disable @typescript-eslint/no-explicit-any */
// // app/api/orders/route.ts
// import { NextResponse } from "next/server";
// import { auth } from "@/auth";
// import { prisma } from "@/lib/prisma";

// type IncomingItem = {
//   productId: string;
//   quantity: number;
// };

// export async function POST(req: Request) {
//   const session = await auth();
//   const user = session?.user as any | undefined;

//   try {
//     const body = await req.json();
//     const { address, paymentMethod, receiptUrl, items } = body as {
//       address: any;
//       paymentMethod: "COD" | "EASYPAISA";
//       receiptUrl?: string | null;
//       items?: IncomingItem[]; // ✅ for guest checkout
//     };

//     if (!address) {
//       return NextResponse.json({ message: "Address is required" }, { status: 400 });
//     }

//     if (!paymentMethod || !["COD", "EASYPAISA"].includes(paymentMethod)) {
//       return NextResponse.json({ message: "Invalid payment method" }, { status: 400 });
//     }

//     if (paymentMethod === "EASYPAISA" && !receiptUrl) {
//       return NextResponse.json(
//         { message: "Receipt is required for EasyPaisa" },
//         { status: 400 }
//       );
//     }

//     // ✅ Logged-in checkout (existing behavior)
//     if (user?.id) {
//       const cartItems = await prisma.cartItem.findMany({
//         where: { userId: user.id },
//         include: { product: true },
//       });

//       if (cartItems.length === 0) {
//         return NextResponse.json({ message: "Cart is empty" }, { status: 400 });
//       }

//       const totalAmount = cartItems.reduce(
//         (sum: number, item: any) => sum + item.product.price * item.quantity,
//         0
//       );

//       const order = await prisma.order.create({
//         data: {
//           userId: user.id,
//           customerName: address?.fullName ?? null,
//           customerPhone: address?.phone ?? null,
//           customerEmail: user?.email ?? null,
//           addressJson: address,
//           totalAmount,
//           paymentMethod,
//           paymentStatus: "PENDING",
//           receiptUrl: paymentMethod === "EASYPAISA" ? receiptUrl ?? null : null,
//           status: "PENDING",
//           items: {
//             create: cartItems.map((item: any) => ({
//               productId: item.productId,
//               title: item.product.title,
//               price: item.product.price,
//               quantity: item.quantity,
//             })),
//           },
//         },
//         include: { items: true },
//       });

//       await prisma.cartItem.deleteMany({ where: { userId: user.id } });

//       return NextResponse.json(order, { status: 201 });
//     }

//     // ✅ Guest checkout (new behavior)
//     if (!Array.isArray(items) || items.length === 0) {
//       return NextResponse.json(
//         { message: "Cart is empty (guest)" },
//         { status: 400 }
//       );
//     }

//     // Validate quantities
//     for (const it of items) {
//       if (!it?.productId || typeof it.quantity !== "number" || it.quantity < 1) {
//         return NextResponse.json({ message: "Invalid cart items" }, { status: 400 });
//       }
//     }

//     // Fetch products + calculate totals (server-trusted)
//     const productIds = items.map((i) => i.productId);
//     const products = await prisma.product.findMany({
//       where: { id: { in: productIds } },
//       include: { images: true },
//     });

//     if (products.length === 0) {
//       return NextResponse.json({ message: "No products found" }, { status: 400 });
//     }

//     // Ensure all items exist
//     const productMap = new Map(products.map((p) => [p.id, p]));
//     for (const it of items) {
//       if (!productMap.has(it.productId)) {
//         return NextResponse.json(
//           { message: "Some products are missing" },
//           { status: 400 }
//         );
//       }
//     }

//     // Stock checks + total
//     let totalAmount = 0;

//     for (const it of items) {
//       const p: any = productMap.get(it.productId);

//       if (p.stock <= 0) {
//         return NextResponse.json(
//           { message: `${p.title} is out of stock` },
//           { status: 400 }
//         );
//       }

//       if (it.quantity > p.stock) {
//         return NextResponse.json(
//           { message: `Only ${p.stock} piece(s) available for ${p.title}` },
//           { status: 400 }
//         );
//       }

//       totalAmount += p.price * it.quantity;
//     }

//     const order = await prisma.order.create({
//       data: {
//         userId: null, // ✅ guest
//         customerName: address?.fullName ?? null,
//         customerPhone: address?.phone ?? null,
//         customerEmail: null,
//         addressJson: address,
//         totalAmount,
//         paymentMethod,
//         paymentStatus: "PENDING",
//         receiptUrl: paymentMethod === "EASYPAISA" ? receiptUrl ?? null : null,
//         status: "PENDING",
//         items: {
//           create: items.map((it) => {
//             const p: any = productMap.get(it.productId);
//             return {
//               productId: it.productId,
//               title: p.title,
//               price: p.price,
//               quantity: it.quantity,
//             };
//           }),
//         },
//       },
//       include: { items: true },
//     });

//     return NextResponse.json(order, { status: 201 });
//   } catch (error) {
//     console.error("Order POST error:", error);
//     return NextResponse.json({ message: "Internal server error" }, { status: 500 });
//   }
// }
/* eslint-disable @typescript-eslint/no-explicit-any */
// app/api/orders/route.ts
import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

type IncomingItem = {
  productId: string;
  quantity: number;
};

export async function POST(req: Request) {
  const session = await auth();
  const user = session?.user as any | undefined;

  try {
    const body = await req.json();
    const { address, paymentMethod, receiptUrl, items } = body as {
      address: any;
      paymentMethod: "COD" | "EASYPAISA";
      receiptUrl?: string | null;
      items?: IncomingItem[]; // ✅ for guest checkout
    };

    if (!address) {
      return NextResponse.json({ message: "Address is required" }, { status: 400 });
    }

    if (!paymentMethod || !["COD", "EASYPAISA"].includes(paymentMethod)) {
      return NextResponse.json({ message: "Invalid payment method" }, { status: 400 });
    }

    if (paymentMethod === "EASYPAISA" && !receiptUrl) {
      return NextResponse.json(
        { message: "Receipt is required for EasyPaisa" },
        { status: 400 }
      );
    }

    // ✅ Logged-in checkout (existing behavior)
    if (user?.id) {
      const cartItems = await prisma.cartItem.findMany({
        where: { userId: user.id },
        include: { product: true },
      });

      if (cartItems.length === 0) {
        return NextResponse.json({ message: "Cart is empty" }, { status: 400 });
      }

      for (const item of cartItems) {
        if (item.product.stock <= 0) return NextResponse.json({ message: `${item.product.title} is out of stock. Please remove it from your cart.`, code: "OUT_OF_STOCK" }, { status: 400 });
        if (!Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > item.product.stock) return NextResponse.json({ message: `Only ${item.product.stock} item(s) are available for ${item.product.title}. Please update your cart.` }, { status: 400 });
      }

      const totalAmount = cartItems.reduce(
        (sum: number, item: any) => sum + item.product.price * item.quantity,
        0
      );

      const order = await prisma.order.create({
        data: {
          userId: user.id,
          customerName: address?.fullName ?? null,
          customerPhone: address?.phone ?? null,
          customerEmail: user?.email ?? null,
          addressJson: address,
          totalAmount,
          paymentMethod,
          paymentStatus: "PENDING",
          receiptUrl: paymentMethod === "EASYPAISA" ? receiptUrl ?? null : null,
          status: "PENDING",
          items: {
            create: cartItems.map((item: any) => ({
              productId: item.productId,
              title: item.product.title,
              price: item.product.price,
              quantity: item.quantity,
            })),
          },
        },
        include: { items: true },
      });

      await prisma.cartItem.deleteMany({ where: { userId: user.id } });

      return NextResponse.json(order, { status: 201 });
    }

    // ✅ Guest checkout
    if (!Array.isArray(items) || items.length === 0) {
      return NextResponse.json({ message: "Cart is empty (guest)" }, { status: 400 });
    }

    for (const it of items) {
      if (!it?.productId || typeof it.quantity !== "number" || it.quantity < 1) {
        return NextResponse.json({ message: "Invalid cart items" }, { status: 400 });
      }
    }

    const productIds = items.map((i) => i.productId);
    const products = await prisma.product.findMany({
      where: { id: { in: productIds } },
      include: { images: true },
    });

    if (products.length === 0) {
      return NextResponse.json({ message: "No products found" }, { status: 400 });
    }

    const productMap = new Map(products.map((p) => [p.id, p] as const));
    for (const it of items) {
      if (!productMap.has(it.productId)) {
        return NextResponse.json({ message: "Some products are missing" }, { status: 400 });
      }
    }

    let totalAmount = 0;

    for (const it of items) {
      const p: any = productMap.get(it.productId);

      if (p.stock <= 0) {
        return NextResponse.json({ message: `${p.title} is out of stock. Please remove it from your cart.`, code: "OUT_OF_STOCK" }, { status: 400 });
      }

      if (it.quantity > p.stock) {
        return NextResponse.json(
          { message: `Only ${p.stock} piece(s) available for ${p.title}` },
          { status: 400 }
        );
      }

      totalAmount += p.price * it.quantity;
    }

    const order = await prisma.order.create({
      data: {
        userId: null, // ✅ guest
        customerName: address?.fullName ?? null,
        customerPhone: address?.phone ?? null,
        customerEmail: null,
        addressJson: address,
        totalAmount,
        paymentMethod,
        paymentStatus: "PENDING",
        receiptUrl: paymentMethod === "EASYPAISA" ? receiptUrl ?? null : null,
        status: "PENDING",
        items: {
          create: items.map((it) => {
            const p: any = productMap.get(it.productId);
            return {
              productId: it.productId,
              title: p.title,
              price: p.price,
              quantity: it.quantity,
            };
          }),
        },
      },
      include: { items: true },
    });

    return NextResponse.json(order, { status: 201 });
  } catch (error) {
    console.error("Order POST error:", error);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}
