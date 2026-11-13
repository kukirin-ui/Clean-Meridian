.class public final Lio/nayuki/qrcodegen/QrCode;
.super Ljava/lang/Object;
.source "SourceFile"


# annotations
.annotation system Ldalvik/annotation/MemberClasses;
    value = {
        Lio/nayuki/qrcodegen/QrCode$Ecc;
    }
.end annotation


# static fields
.field static final synthetic $assertionsDisabled:Z = false

.field private static final ECC_CODEWORDS_PER_BLOCK:[[B

.field public static final MAX_VERSION:I = 0x28

.field public static final MIN_VERSION:I = 0x1

.field private static final NUM_ERROR_CORRECTION_BLOCKS:[[B

.field private static final PENALTY_N1:I = 0x3

.field private static final PENALTY_N2:I = 0x3

.field private static final PENALTY_N3:I = 0x28

.field private static final PENALTY_N4:I = 0xa


# instance fields
.field public final errorCorrectionLevel:Lio/nayuki/qrcodegen/QrCode$Ecc;

.field private isFunction:[[Z

.field public final mask:I

.field private modules:[[Z

.field public final size:I

.field public final version:I


# direct methods
.method static constructor <clinit>()V
    .locals 5

    const/16 v0, 0x29

    new-array v1, v0, [B

    fill-array-data v1, :array_0

    new-array v2, v0, [B

    fill-array-data v2, :array_1

    new-array v3, v0, [B

    fill-array-data v3, :array_2

    new-array v4, v0, [B

    fill-array-data v4, :array_3

    filled-new-array {v1, v2, v3, v4}, [[B

    move-result-object v1

    sput-object v1, Lio/nayuki/qrcodegen/QrCode;->ECC_CODEWORDS_PER_BLOCK:[[B

    new-array v1, v0, [B

    fill-array-data v1, :array_4

    new-array v2, v0, [B

    fill-array-data v2, :array_5

    new-array v3, v0, [B

    fill-array-data v3, :array_6

    new-array v0, v0, [B

    fill-array-data v0, :array_7

    filled-new-array {v1, v2, v3, v0}, [[B

    move-result-object v0

    sput-object v0, Lio/nayuki/qrcodegen/QrCode;->NUM_ERROR_CORRECTION_BLOCKS:[[B

    return-void

    nop

    :array_0
    .array-data 1
        -0x1t
        0x7t
        0xat
        0xft
        0x14t
        0x1at
        0x12t
        0x14t
        0x18t
        0x1et
        0x12t
        0x14t
        0x18t
        0x1at
        0x1et
        0x16t
        0x18t
        0x1ct
        0x1et
        0x1ct
        0x1ct
        0x1ct
        0x1ct
        0x1et
        0x1et
        0x1at
        0x1ct
        0x1et
        0x1et
        0x1et
        0x1et
        0x1et
        0x1et
        0x1et
        0x1et
        0x1et
        0x1et
        0x1et
        0x1et
        0x1et
        0x1et
    .end array-data

    nop

    :array_1
    .array-data 1
        -0x1t
        0xat
        0x10t
        0x1at
        0x12t
        0x18t
        0x10t
        0x12t
        0x16t
        0x16t
        0x1at
        0x1et
        0x16t
        0x16t
        0x18t
        0x18t
        0x1ct
        0x1ct
        0x1at
        0x1at
        0x1at
        0x1at
        0x1ct
        0x1ct
        0x1ct
        0x1ct
        0x1ct
        0x1ct
        0x1ct
        0x1ct
        0x1ct
        0x1ct
        0x1ct
        0x1ct
        0x1ct
        0x1ct
        0x1ct
        0x1ct
        0x1ct
        0x1ct
        0x1ct
    .end array-data

    nop

    :array_2
    .array-data 1
        -0x1t
        0xdt
        0x16t
        0x12t
        0x1at
        0x12t
        0x18t
        0x12t
        0x16t
        0x14t
        0x18t
        0x1ct
        0x1at
        0x18t
        0x14t
        0x1et
        0x18t
        0x1ct
        0x1ct
        0x1at
        0x1et
        0x1ct
        0x1et
        0x1et
        0x1et
        0x1et
        0x1ct
        0x1et
        0x1et
        0x1et
        0x1et
        0x1et
        0x1et
        0x1et
        0x1et
        0x1et
        0x1et
        0x1et
        0x1et
        0x1et
        0x1et
    .end array-data

    nop

    :array_3
    .array-data 1
        -0x1t
        0x11t
        0x1ct
        0x16t
        0x10t
        0x16t
        0x1ct
        0x1at
        0x1at
        0x18t
        0x1ct
        0x18t
        0x1ct
        0x16t
        0x18t
        0x18t
        0x1et
        0x1ct
        0x1ct
        0x1at
        0x1ct
        0x1et
        0x18t
        0x1et
        0x1et
        0x1et
        0x1et
        0x1et
        0x1et
        0x1et
        0x1et
        0x1et
        0x1et
        0x1et
        0x1et
        0x1et
        0x1et
        0x1et
        0x1et
        0x1et
        0x1et
    .end array-data

    nop

    :array_4
    .array-data 1
        -0x1t
        0x1t
        0x1t
        0x1t
        0x1t
        0x1t
        0x2t
        0x2t
        0x2t
        0x2t
        0x4t
        0x4t
        0x4t
        0x4t
        0x4t
        0x6t
        0x6t
        0x6t
        0x6t
        0x7t
        0x8t
        0x8t
        0x9t
        0x9t
        0xat
        0xct
        0xct
        0xct
        0xdt
        0xet
        0xft
        0x10t
        0x11t
        0x12t
        0x13t
        0x13t
        0x14t
        0x15t
        0x16t
        0x18t
        0x19t
    .end array-data

    nop

    :array_5
    .array-data 1
        -0x1t
        0x1t
        0x1t
        0x1t
        0x2t
        0x2t
        0x4t
        0x4t
        0x4t
        0x5t
        0x5t
        0x5t
        0x8t
        0x9t
        0x9t
        0xat
        0xat
        0xbt
        0xdt
        0xet
        0x10t
        0x11t
        0x11t
        0x12t
        0x14t
        0x15t
        0x17t
        0x19t
        0x1at
        0x1ct
        0x1dt
        0x1ft
        0x21t
        0x23t
        0x25t
        0x26t
        0x28t
        0x2bt
        0x2dt
        0x2ft
        0x31t
    .end array-data

    nop

    :array_6
    .array-data 1
        -0x1t
        0x1t
        0x1t
        0x2t
        0x2t
        0x4t
        0x4t
        0x6t
        0x6t
        0x8t
        0x8t
        0x8t
        0xat
        0xct
        0x10t
        0xct
        0x11t
        0x10t
        0x12t
        0x15t
        0x14t
        0x17t
        0x17t
        0x19t
        0x1bt
        0x1dt
        0x22t
        0x22t
        0x23t
        0x26t
        0x28t
        0x2bt
        0x2dt
        0x30t
        0x33t
        0x35t
        0x38t
        0x3bt
        0x3et
        0x41t
        0x44t
    .end array-data

    nop

    :array_7
    .array-data 1
        -0x1t
        0x1t
        0x1t
        0x2t
        0x4t
        0x4t
        0x4t
        0x5t
        0x6t
        0x8t
        0x8t
        0xbt
        0xbt
        0x10t
        0x10t
        0x12t
        0x10t
        0x13t
        0x15t
        0x19t
        0x19t
        0x19t
        0x22t
        0x1et
        0x20t
        0x23t
        0x25t
        0x28t
        0x2at
        0x2dt
        0x30t
        0x33t
        0x36t
        0x39t
        0x3ct
        0x3ft
        0x42t
        0x46t
        0x4at
        0x4dt
        0x51t
    .end array-data
.end method

.method public constructor <init>(ILio/nayuki/qrcodegen/QrCode$Ecc;[BI)V
    .locals 5

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    const/4 v0, 0x1

    if-lt p1, v0, :cond_3

    const/16 v1, 0x28

    if-gt p1, v1, :cond_3

    const/4 v1, -0x1

    if-lt p4, v1, :cond_2

    const/4 v2, 0x7

    if-gt p4, v2, :cond_2

    iput p1, p0, Lio/nayuki/qrcodegen/QrCode;->version:I

    mul-int/lit8 p1, p1, 0x4

    add-int/lit8 p1, p1, 0x11

    iput p1, p0, Lio/nayuki/qrcodegen/QrCode;->size:I

    invoke-static {p2}, Ljava/util/Objects;->requireNonNull(Ljava/lang/Object;)Ljava/lang/Object;

    iput-object p2, p0, Lio/nayuki/qrcodegen/QrCode;->errorCorrectionLevel:Lio/nayuki/qrcodegen/QrCode$Ecc;

    invoke-static {p3}, Ljava/util/Objects;->requireNonNull(Ljava/lang/Object;)Ljava/lang/Object;

    const/4 p2, 0x2

    new-array v2, p2, [I

    aput p1, v2, v0

    const/4 v3, 0x0

    aput p1, v2, v3

    sget-object v4, Ljava/lang/Boolean;->TYPE:Ljava/lang/Class;

    invoke-static {v4, v2}, Ljava/lang/reflect/Array;->newInstance(Ljava/lang/Class;[I)Ljava/lang/Object;

    move-result-object v2

    check-cast v2, [[Z

    iput-object v2, p0, Lio/nayuki/qrcodegen/QrCode;->modules:[[Z

    new-array p2, p2, [I

    aput p1, p2, v0

    aput p1, p2, v3

    invoke-static {v4, p2}, Ljava/lang/reflect/Array;->newInstance(Ljava/lang/Class;[I)Ljava/lang/Object;

    move-result-object p1

    check-cast p1, [[Z

    iput-object p1, p0, Lio/nayuki/qrcodegen/QrCode;->isFunction:[[Z

    invoke-direct {p0}, Lio/nayuki/qrcodegen/QrCode;->drawFunctionPatterns()V

    invoke-direct {p0, p3}, Lio/nayuki/qrcodegen/QrCode;->addEccAndInterleave([B)[B

    move-result-object p1

    invoke-direct {p0, p1}, Lio/nayuki/qrcodegen/QrCode;->drawCodewords([B)V

    if-ne p4, v1, :cond_1

    const p1, 0x7fffffff

    :goto_0
    const/16 p2, 0x8

    if-ge v3, p2, :cond_1

    invoke-direct {p0, v3}, Lio/nayuki/qrcodegen/QrCode;->applyMask(I)V

    invoke-direct {p0, v3}, Lio/nayuki/qrcodegen/QrCode;->drawFormatBits(I)V

    invoke-direct {p0}, Lio/nayuki/qrcodegen/QrCode;->getPenaltyScore()I

    move-result p2

    if-ge p2, p1, :cond_0

    move p1, p2

    move p4, v3

    :cond_0
    invoke-direct {p0, v3}, Lio/nayuki/qrcodegen/QrCode;->applyMask(I)V

    add-int/lit8 v3, v3, 0x1

    goto :goto_0

    :cond_1
    iput p4, p0, Lio/nayuki/qrcodegen/QrCode;->mask:I

    invoke-direct {p0, p4}, Lio/nayuki/qrcodegen/QrCode;->applyMask(I)V

    invoke-direct {p0, p4}, Lio/nayuki/qrcodegen/QrCode;->drawFormatBits(I)V

    const/4 p1, 0x0

    iput-object p1, p0, Lio/nayuki/qrcodegen/QrCode;->isFunction:[[Z

    return-void

    :cond_2
    new-instance p1, Ljava/lang/IllegalArgumentException;

    const-string p2, "Mask value out of range"

    invoke-direct {p1, p2}, Ljava/lang/IllegalArgumentException;-><init>(Ljava/lang/String;)V

    throw p1

    :cond_3
    new-instance p1, Ljava/lang/IllegalArgumentException;

    const-string p2, "Version value out of range"

    invoke-direct {p1, p2}, Ljava/lang/IllegalArgumentException;-><init>(Ljava/lang/String;)V

    throw p1
.end method

.method private addEccAndInterleave([B)[B
    .locals 14

    invoke-static {p1}, Ljava/util/Objects;->requireNonNull(Ljava/lang/Object;)Ljava/lang/Object;

    array-length v0, p1

    iget v1, p0, Lio/nayuki/qrcodegen/QrCode;->version:I

    iget-object v2, p0, Lio/nayuki/qrcodegen/QrCode;->errorCorrectionLevel:Lio/nayuki/qrcodegen/QrCode$Ecc;

    invoke-static {v1, v2}, Lio/nayuki/qrcodegen/QrCode;->getNumDataCodewords(ILio/nayuki/qrcodegen/QrCode$Ecc;)I

    move-result v1

    if-ne v0, v1, :cond_6

    sget-object v0, Lio/nayuki/qrcodegen/QrCode;->NUM_ERROR_CORRECTION_BLOCKS:[[B

    iget-object v1, p0, Lio/nayuki/qrcodegen/QrCode;->errorCorrectionLevel:Lio/nayuki/qrcodegen/QrCode$Ecc;

    invoke-virtual {v1}, Ljava/lang/Enum;->ordinal()I

    move-result v1

    aget-object v0, v0, v1

    iget v1, p0, Lio/nayuki/qrcodegen/QrCode;->version:I

    aget-byte v0, v0, v1

    sget-object v1, Lio/nayuki/qrcodegen/QrCode;->ECC_CODEWORDS_PER_BLOCK:[[B

    iget-object v2, p0, Lio/nayuki/qrcodegen/QrCode;->errorCorrectionLevel:Lio/nayuki/qrcodegen/QrCode$Ecc;

    invoke-virtual {v2}, Ljava/lang/Enum;->ordinal()I

    move-result v2

    aget-object v1, v1, v2

    iget v2, p0, Lio/nayuki/qrcodegen/QrCode;->version:I

    aget-byte v1, v1, v2

    invoke-static {v2}, Lio/nayuki/qrcodegen/QrCode;->getNumRawDataModules(I)I

    move-result v2

    div-int/lit8 v2, v2, 0x8

    rem-int v3, v2, v0

    sub-int v3, v0, v3

    div-int v4, v2, v0

    new-array v5, v0, [[B

    invoke-static {v1}, Lio/nayuki/qrcodegen/QrCode;->reedSolomonComputeDivisor(I)[B

    move-result-object v6

    const/4 v7, 0x0

    move v8, v7

    move v9, v8

    :goto_0
    if-ge v8, v0, :cond_1

    add-int v10, v9, v4

    sub-int/2addr v10, v1

    if-ge v8, v3, :cond_0

    move v11, v7

    goto :goto_1

    :cond_0
    const/4 v11, 0x1

    :goto_1
    add-int/2addr v10, v11

    invoke-static {p1, v9, v10}, Ljava/util/Arrays;->copyOfRange([BII)[B

    move-result-object v10

    array-length v11, v10

    add-int/2addr v9, v11

    add-int/lit8 v11, v4, 0x1

    invoke-static {v10, v11}, Ljava/util/Arrays;->copyOf([BI)[B

    move-result-object v11

    invoke-static {v10, v6}, Lio/nayuki/qrcodegen/QrCode;->reedSolomonComputeRemainder([B[B)[B

    move-result-object v10

    array-length v12, v11

    sub-int/2addr v12, v1

    array-length v13, v10

    invoke-static {v10, v7, v11, v12, v13}, Ljava/lang/System;->arraycopy(Ljava/lang/Object;ILjava/lang/Object;II)V

    aput-object v11, v5, v8

    add-int/lit8 v8, v8, 0x1

    goto :goto_0

    :cond_1
    new-array p1, v2, [B

    move v2, v7

    move v6, v2

    :goto_2
    aget-object v8, v5, v7

    array-length v8, v8

    if-ge v2, v8, :cond_5

    move v8, v7

    :goto_3
    if-ge v8, v0, :cond_4

    sub-int v9, v4, v1

    if-ne v2, v9, :cond_2

    if-lt v8, v3, :cond_3

    :cond_2
    aget-object v9, v5, v8

    aget-byte v9, v9, v2

    aput-byte v9, p1, v6

    add-int/lit8 v6, v6, 0x1

    :cond_3
    add-int/lit8 v8, v8, 0x1

    goto :goto_3

    :cond_4
    add-int/lit8 v2, v2, 0x1

    goto :goto_2

    :cond_5
    return-object p1

    :cond_6
    new-instance p1, Ljava/lang/IllegalArgumentException;

    invoke-direct {p1}, Ljava/lang/IllegalArgumentException;-><init>()V

    throw p1
.end method

.method private applyMask(I)V
    .locals 8

    if-ltz p1, :cond_3

    const/4 v0, 0x7

    if-gt p1, v0, :cond_3

    const/4 v0, 0x0

    move v1, v0

    :goto_0
    iget v2, p0, Lio/nayuki/qrcodegen/QrCode;->size:I

    if-ge v1, v2, :cond_2

    move v2, v0

    :goto_1
    iget v3, p0, Lio/nayuki/qrcodegen/QrCode;->size:I

    if-ge v2, v3, :cond_1

    const/4 v3, 0x1

    packed-switch p1, :pswitch_data_0

    new-instance p1, Ljava/lang/AssertionError;

    invoke-direct {p1}, Ljava/lang/AssertionError;-><init>()V

    throw p1

    :pswitch_0
    add-int v4, v2, v1

    rem-int/lit8 v4, v4, 0x2

    mul-int v5, v2, v1

    rem-int/lit8 v5, v5, 0x3

    add-int/2addr v5, v4

    rem-int/lit8 v5, v5, 0x2

    if-nez v5, :cond_0

    :goto_2
    move v4, v3

    goto :goto_3

    :cond_0
    move v4, v0

    goto :goto_3

    :pswitch_1
    mul-int v4, v2, v1

    rem-int/lit8 v5, v4, 0x2

    rem-int/lit8 v4, v4, 0x3

    add-int/2addr v4, v5

    rem-int/lit8 v4, v4, 0x2

    if-nez v4, :cond_0

    goto :goto_2

    :pswitch_2
    mul-int v4, v2, v1

    rem-int/lit8 v5, v4, 0x2

    rem-int/lit8 v4, v4, 0x3

    add-int/2addr v4, v5

    if-nez v4, :cond_0

    goto :goto_2

    :pswitch_3
    div-int/lit8 v4, v2, 0x3

    div-int/lit8 v5, v1, 0x2

    add-int/2addr v5, v4

    rem-int/lit8 v5, v5, 0x2

    if-nez v5, :cond_0

    goto :goto_2

    :pswitch_4
    add-int v4, v2, v1

    rem-int/lit8 v4, v4, 0x3

    if-nez v4, :cond_0

    goto :goto_2

    :pswitch_5
    rem-int/lit8 v4, v2, 0x3

    if-nez v4, :cond_0

    goto :goto_2

    :pswitch_6
    rem-int/lit8 v4, v1, 0x2

    if-nez v4, :cond_0

    goto :goto_2

    :pswitch_7
    add-int v4, v2, v1

    rem-int/lit8 v4, v4, 0x2

    if-nez v4, :cond_0

    goto :goto_2

    :goto_3
    iget-object v5, p0, Lio/nayuki/qrcodegen/QrCode;->modules:[[Z

    aget-object v5, v5, v1

    aget-boolean v6, v5, v2

    iget-object v7, p0, Lio/nayuki/qrcodegen/QrCode;->isFunction:[[Z

    aget-object v7, v7, v1

    aget-boolean v7, v7, v2

    xor-int/2addr v3, v7

    and-int/2addr v3, v4

    xor-int/2addr v3, v6

    aput-boolean v3, v5, v2

    add-int/lit8 v2, v2, 0x1

    goto :goto_1

    :cond_1
    add-int/lit8 v1, v1, 0x1

    goto :goto_0

    :cond_2
    return-void

    :cond_3
    new-instance p1, Ljava/lang/IllegalArgumentException;

    const-string v0, "Mask value out of range"

    invoke-direct {p1, v0}, Ljava/lang/IllegalArgumentException;-><init>(Ljava/lang/String;)V

    throw p1

    nop

    :pswitch_data_0
    .packed-switch 0x0
        :pswitch_7
        :pswitch_6
        :pswitch_5
        :pswitch_4
        :pswitch_3
        :pswitch_2
        :pswitch_1
        :pswitch_0
    .end packed-switch
.end method

.method private drawAlignmentPattern(II)V
    .locals 8

    const/4 v0, -0x2

    move v1, v0

    :goto_0
    const/4 v2, 0x2

    if-gt v1, v2, :cond_2

    move v3, v0

    :goto_1
    if-gt v3, v2, :cond_1

    add-int v4, p1, v3

    add-int v5, p2, v1

    invoke-static {v3}, Ljava/lang/Math;->abs(I)I

    move-result v6

    invoke-static {v1}, Ljava/lang/Math;->abs(I)I

    move-result v7

    invoke-static {v6, v7}, Ljava/lang/Math;->max(II)I

    move-result v6

    const/4 v7, 0x1

    if-eq v6, v7, :cond_0

    goto :goto_2

    :cond_0
    const/4 v7, 0x0

    :goto_2
    invoke-direct {p0, v4, v5, v7}, Lio/nayuki/qrcodegen/QrCode;->setFunctionModule(IIZ)V

    add-int/lit8 v3, v3, 0x1

    goto :goto_1

    :cond_1
    add-int/lit8 v1, v1, 0x1

    goto :goto_0

    :cond_2
    return-void
.end method

.method private drawCodewords([B)V
    .locals 10

    invoke-static {p1}, Ljava/util/Objects;->requireNonNull(Ljava/lang/Object;)Ljava/lang/Object;

    array-length v0, p1

    iget v1, p0, Lio/nayuki/qrcodegen/QrCode;->version:I

    invoke-static {v1}, Lio/nayuki/qrcodegen/QrCode;->getNumRawDataModules(I)I

    move-result v1

    div-int/lit8 v1, v1, 0x8

    if-ne v0, v1, :cond_6

    iget v0, p0, Lio/nayuki/qrcodegen/QrCode;->size:I

    const/4 v1, 0x1

    sub-int/2addr v0, v1

    const/4 v2, 0x0

    move v3, v2

    :goto_0
    if-lt v0, v1, :cond_5

    const/4 v4, 0x6

    if-ne v0, v4, :cond_0

    const/4 v0, 0x5

    :cond_0
    move v4, v2

    :goto_1
    iget v5, p0, Lio/nayuki/qrcodegen/QrCode;->size:I

    if-ge v4, v5, :cond_4

    move v5, v2

    :goto_2
    const/4 v6, 0x2

    if-ge v5, v6, :cond_3

    sub-int v7, v0, v5

    add-int/lit8 v8, v0, 0x1

    and-int/2addr v6, v8

    if-nez v6, :cond_1

    iget v6, p0, Lio/nayuki/qrcodegen/QrCode;->size:I

    sub-int/2addr v6, v1

    sub-int/2addr v6, v4

    goto :goto_3

    :cond_1
    move v6, v4

    :goto_3
    iget-object v8, p0, Lio/nayuki/qrcodegen/QrCode;->isFunction:[[Z

    aget-object v8, v8, v6

    aget-boolean v8, v8, v7

    if-nez v8, :cond_2

    array-length v8, p1

    mul-int/lit8 v8, v8, 0x8

    if-ge v3, v8, :cond_2

    iget-object v8, p0, Lio/nayuki/qrcodegen/QrCode;->modules:[[Z

    aget-object v6, v8, v6

    ushr-int/lit8 v8, v3, 0x3

    aget-byte v8, p1, v8

    and-int/lit8 v9, v3, 0x7

    rsub-int/lit8 v9, v9, 0x7

    invoke-static {v8, v9}, Lio/nayuki/qrcodegen/QrCode;->getBit(II)Z

    move-result v8

    aput-boolean v8, v6, v7

    add-int/lit8 v3, v3, 0x1

    :cond_2
    add-int/lit8 v5, v5, 0x1

    goto :goto_2

    :cond_3
    add-int/lit8 v4, v4, 0x1

    goto :goto_1

    :cond_4
    add-int/lit8 v0, v0, -0x2

    goto :goto_0

    :cond_5
    return-void

    :cond_6
    new-instance p1, Ljava/lang/IllegalArgumentException;

    invoke-direct {p1}, Ljava/lang/IllegalArgumentException;-><init>()V

    throw p1
.end method

.method private drawFinderPattern(II)V
    .locals 8

    const/4 v0, -0x4

    move v1, v0

    :goto_0
    const/4 v2, 0x4

    if-gt v1, v2, :cond_3

    move v3, v0

    :goto_1
    if-gt v3, v2, :cond_2

    invoke-static {v3}, Ljava/lang/Math;->abs(I)I

    move-result v4

    invoke-static {v1}, Ljava/lang/Math;->abs(I)I

    move-result v5

    invoke-static {v4, v5}, Ljava/lang/Math;->max(II)I

    move-result v4

    add-int v5, p1, v3

    add-int v6, p2, v1

    if-ltz v5, :cond_1

    iget v7, p0, Lio/nayuki/qrcodegen/QrCode;->size:I

    if-ge v5, v7, :cond_1

    if-ltz v6, :cond_1

    if-ge v6, v7, :cond_1

    const/4 v7, 0x2

    if-eq v4, v7, :cond_0

    if-eq v4, v2, :cond_0

    const/4 v4, 0x1

    goto :goto_2

    :cond_0
    const/4 v4, 0x0

    :goto_2
    invoke-direct {p0, v5, v6, v4}, Lio/nayuki/qrcodegen/QrCode;->setFunctionModule(IIZ)V

    :cond_1
    add-int/lit8 v3, v3, 0x1

    goto :goto_1

    :cond_2
    add-int/lit8 v1, v1, 0x1

    goto :goto_0

    :cond_3
    return-void
.end method

.method private drawFormatBits(I)V
    .locals 6

    iget-object v0, p0, Lio/nayuki/qrcodegen/QrCode;->errorCorrectionLevel:Lio/nayuki/qrcodegen/QrCode$Ecc;

    iget v0, v0, Lio/nayuki/qrcodegen/QrCode$Ecc;->formatBits:I

    shl-int/lit8 v0, v0, 0x3

    or-int/2addr p1, v0

    const/4 v0, 0x0

    move v2, p1

    move v1, v0

    :goto_0
    const/16 v3, 0xa

    if-ge v1, v3, :cond_0

    shl-int/lit8 v3, v2, 0x1

    ushr-int/lit8 v2, v2, 0x9

    mul-int/lit16 v2, v2, 0x537

    xor-int/2addr v2, v3

    add-int/lit8 v1, v1, 0x1

    goto :goto_0

    :cond_0
    shl-int/2addr p1, v3

    or-int/2addr p1, v2

    xor-int/lit16 p1, p1, 0x5412

    move v1, v0

    :goto_1
    const/4 v2, 0x5

    const/16 v3, 0x8

    if-gt v1, v2, :cond_1

    invoke-static {p1, v1}, Lio/nayuki/qrcodegen/QrCode;->getBit(II)Z

    move-result v2

    invoke-direct {p0, v3, v1, v2}, Lio/nayuki/qrcodegen/QrCode;->setFunctionModule(IIZ)V

    add-int/lit8 v1, v1, 0x1

    goto :goto_1

    :cond_1
    const/4 v1, 0x6

    invoke-static {p1, v1}, Lio/nayuki/qrcodegen/QrCode;->getBit(II)Z

    move-result v1

    const/4 v2, 0x7

    invoke-direct {p0, v3, v2, v1}, Lio/nayuki/qrcodegen/QrCode;->setFunctionModule(IIZ)V

    invoke-static {p1, v2}, Lio/nayuki/qrcodegen/QrCode;->getBit(II)Z

    move-result v1

    invoke-direct {p0, v3, v3, v1}, Lio/nayuki/qrcodegen/QrCode;->setFunctionModule(IIZ)V

    invoke-static {p1, v3}, Lio/nayuki/qrcodegen/QrCode;->getBit(II)Z

    move-result v1

    invoke-direct {p0, v2, v3, v1}, Lio/nayuki/qrcodegen/QrCode;->setFunctionModule(IIZ)V

    const/16 v1, 0x9

    :goto_2
    const/16 v2, 0xf

    if-ge v1, v2, :cond_2

    rsub-int/lit8 v2, v1, 0xe

    invoke-static {p1, v1}, Lio/nayuki/qrcodegen/QrCode;->getBit(II)Z

    move-result v4

    invoke-direct {p0, v2, v3, v4}, Lio/nayuki/qrcodegen/QrCode;->setFunctionModule(IIZ)V

    add-int/lit8 v1, v1, 0x1

    goto :goto_2

    :cond_2
    :goto_3
    const/4 v1, 0x1

    if-ge v0, v3, :cond_3

    iget v4, p0, Lio/nayuki/qrcodegen/QrCode;->size:I

    sub-int/2addr v4, v1

    sub-int/2addr v4, v0

    invoke-static {p1, v0}, Lio/nayuki/qrcodegen/QrCode;->getBit(II)Z

    move-result v1

    invoke-direct {p0, v4, v3, v1}, Lio/nayuki/qrcodegen/QrCode;->setFunctionModule(IIZ)V

    add-int/lit8 v0, v0, 0x1

    goto :goto_3

    :cond_3
    move v0, v3

    :goto_4
    if-ge v0, v2, :cond_4

    iget v4, p0, Lio/nayuki/qrcodegen/QrCode;->size:I

    sub-int/2addr v4, v2

    add-int/2addr v4, v0

    invoke-static {p1, v0}, Lio/nayuki/qrcodegen/QrCode;->getBit(II)Z

    move-result v5

    invoke-direct {p0, v3, v4, v5}, Lio/nayuki/qrcodegen/QrCode;->setFunctionModule(IIZ)V

    add-int/lit8 v0, v0, 0x1

    goto :goto_4

    :cond_4
    iget p1, p0, Lio/nayuki/qrcodegen/QrCode;->size:I

    sub-int/2addr p1, v3

    invoke-direct {p0, v3, p1, v1}, Lio/nayuki/qrcodegen/QrCode;->setFunctionModule(IIZ)V

    return-void
.end method

.method private drawFunctionPatterns()V
    .locals 7

    const/4 v0, 0x0

    move v1, v0

    :goto_0
    iget v2, p0, Lio/nayuki/qrcodegen/QrCode;->size:I

    if-ge v1, v2, :cond_2

    rem-int/lit8 v2, v1, 0x2

    const/4 v3, 0x1

    if-nez v2, :cond_0

    move v4, v3

    goto :goto_1

    :cond_0
    move v4, v0

    :goto_1
    const/4 v5, 0x6

    invoke-direct {p0, v5, v1, v4}, Lio/nayuki/qrcodegen/QrCode;->setFunctionModule(IIZ)V

    if-nez v2, :cond_1

    goto :goto_2

    :cond_1
    move v3, v0

    :goto_2
    invoke-direct {p0, v1, v5, v3}, Lio/nayuki/qrcodegen/QrCode;->setFunctionModule(IIZ)V

    add-int/lit8 v1, v1, 0x1

    goto :goto_0

    :cond_2
    const/4 v1, 0x3

    invoke-direct {p0, v1, v1}, Lio/nayuki/qrcodegen/QrCode;->drawFinderPattern(II)V

    iget v2, p0, Lio/nayuki/qrcodegen/QrCode;->size:I

    add-int/lit8 v2, v2, -0x4

    invoke-direct {p0, v2, v1}, Lio/nayuki/qrcodegen/QrCode;->drawFinderPattern(II)V

    iget v2, p0, Lio/nayuki/qrcodegen/QrCode;->size:I

    add-int/lit8 v2, v2, -0x4

    invoke-direct {p0, v1, v2}, Lio/nayuki/qrcodegen/QrCode;->drawFinderPattern(II)V

    invoke-direct {p0}, Lio/nayuki/qrcodegen/QrCode;->getAlignmentPatternPositions()[I

    move-result-object v1

    array-length v2, v1

    move v3, v0

    :goto_3
    if-ge v3, v2, :cond_8

    move v4, v0

    :goto_4
    if-ge v4, v2, :cond_7

    if-nez v3, :cond_3

    if-eqz v4, :cond_6

    :cond_3
    if-nez v3, :cond_4

    add-int/lit8 v5, v2, -0x1

    if-eq v4, v5, :cond_6

    :cond_4
    add-int/lit8 v5, v2, -0x1

    if-ne v3, v5, :cond_5

    if-eqz v4, :cond_6

    :cond_5
    aget v5, v1, v3

    aget v6, v1, v4

    invoke-direct {p0, v5, v6}, Lio/nayuki/qrcodegen/QrCode;->drawAlignmentPattern(II)V

    :cond_6
    add-int/lit8 v4, v4, 0x1

    goto :goto_4

    :cond_7
    add-int/lit8 v3, v3, 0x1

    goto :goto_3

    :cond_8
    invoke-direct {p0, v0}, Lio/nayuki/qrcodegen/QrCode;->drawFormatBits(I)V

    invoke-direct {p0}, Lio/nayuki/qrcodegen/QrCode;->drawVersion()V

    return-void
.end method

.method private drawVersion()V
    .locals 5

    iget v0, p0, Lio/nayuki/qrcodegen/QrCode;->version:I

    const/4 v1, 0x7

    if-ge v0, v1, :cond_0

    return-void

    :cond_0
    const/4 v1, 0x0

    move v2, v1

    :goto_0
    const/16 v3, 0xc

    if-ge v2, v3, :cond_1

    shl-int/lit8 v3, v0, 0x1

    ushr-int/lit8 v0, v0, 0xb

    mul-int/lit16 v0, v0, 0x1f25

    xor-int/2addr v0, v3

    add-int/lit8 v2, v2, 0x1

    goto :goto_0

    :cond_1
    iget v2, p0, Lio/nayuki/qrcodegen/QrCode;->version:I

    shl-int/2addr v2, v3

    or-int/2addr v0, v2

    :goto_1
    const/16 v2, 0x12

    if-ge v1, v2, :cond_2

    invoke-static {v0, v1}, Lio/nayuki/qrcodegen/QrCode;->getBit(II)Z

    move-result v2

    iget v3, p0, Lio/nayuki/qrcodegen/QrCode;->size:I

    add-int/lit8 v3, v3, -0xb

    rem-int/lit8 v4, v1, 0x3

    add-int/2addr v4, v3

    div-int/lit8 v3, v1, 0x3

    invoke-direct {p0, v4, v3, v2}, Lio/nayuki/qrcodegen/QrCode;->setFunctionModule(IIZ)V

    invoke-direct {p0, v3, v4, v2}, Lio/nayuki/qrcodegen/QrCode;->setFunctionModule(IIZ)V

    add-int/lit8 v1, v1, 0x1

    goto :goto_1

    :cond_2
    return-void
.end method

.method public static encodeBinary([BLio/nayuki/qrcodegen/QrCode$Ecc;)Lio/nayuki/qrcodegen/QrCode;
    .locals 0

    invoke-static {p0}, Ljava/util/Objects;->requireNonNull(Ljava/lang/Object;)Ljava/lang/Object;

    invoke-static {p1}, Ljava/util/Objects;->requireNonNull(Ljava/lang/Object;)Ljava/lang/Object;

    invoke-static {p0}, Lio/nayuki/qrcodegen/QrSegment;->makeBytes([B)Lio/nayuki/qrcodegen/QrSegment;

    move-result-object p0

    filled-new-array {p0}, [Lio/nayuki/qrcodegen/QrSegment;

    move-result-object p0

    invoke-static {p0}, Ljava/util/Arrays;->asList([Ljava/lang/Object;)Ljava/util/List;

    move-result-object p0

    invoke-static {p0, p1}, Lio/nayuki/qrcodegen/QrCode;->encodeSegments(Ljava/util/List;Lio/nayuki/qrcodegen/QrCode$Ecc;)Lio/nayuki/qrcodegen/QrCode;

    move-result-object p0

    return-object p0
.end method

.method public static encodeSegments(Ljava/util/List;Lio/nayuki/qrcodegen/QrCode$Ecc;)Lio/nayuki/qrcodegen/QrCode;
    .locals 6
    .annotation system Ldalvik/annotation/Signature;
        value = {
            "(",
            "Ljava/util/List<",
            "Lio/nayuki/qrcodegen/QrSegment;",
            ">;",
            "Lio/nayuki/qrcodegen/QrCode$Ecc;",
            ")",
            "Lio/nayuki/qrcodegen/QrCode;"
        }
    .end annotation

    const/4 v4, -0x1

    const/4 v5, 0x1

    const/4 v2, 0x1

    const/16 v3, 0x28

    move-object v0, p0

    move-object v1, p1

    .line 1
    invoke-static/range {v0 .. v5}, Lio/nayuki/qrcodegen/QrCode;->encodeSegments(Ljava/util/List;Lio/nayuki/qrcodegen/QrCode$Ecc;IIIZ)Lio/nayuki/qrcodegen/QrCode;

    move-result-object p0

    return-object p0
.end method

.method public static encodeSegments(Ljava/util/List;Lio/nayuki/qrcodegen/QrCode$Ecc;IIIZ)Lio/nayuki/qrcodegen/QrCode;
    .locals 8
    .annotation system Ldalvik/annotation/Signature;
        value = {
            "(",
            "Ljava/util/List<",
            "Lio/nayuki/qrcodegen/QrSegment;",
            ">;",
            "Lio/nayuki/qrcodegen/QrCode$Ecc;",
            "IIIZ)",
            "Lio/nayuki/qrcodegen/QrCode;"
        }
    .end annotation

    .line 2
    invoke-static {p0}, Ljava/util/Objects;->requireNonNull(Ljava/lang/Object;)Ljava/lang/Object;

    .line 3
    invoke-static {p1}, Ljava/util/Objects;->requireNonNull(Ljava/lang/Object;)Ljava/lang/Object;

    const/4 v0, 0x1

    if-gt v0, p2, :cond_8

    if-gt p2, p3, :cond_8

    const/16 v0, 0x28

    if-gt p3, v0, :cond_8

    const/4 v0, -0x1

    if-lt p4, v0, :cond_8

    const/4 v1, 0x7

    if-gt p4, v1, :cond_8

    .line 4
    :goto_0
    invoke-static {p2, p1}, Lio/nayuki/qrcodegen/QrCode;->getNumDataCodewords(ILio/nayuki/qrcodegen/QrCode$Ecc;)I

    move-result v2

    const/16 v3, 0x8

    mul-int/2addr v2, v3

    .line 5
    invoke-static {p0, p2}, Lio/nayuki/qrcodegen/QrSegment;->getTotalBits(Ljava/util/List;I)I

    move-result v4

    if-eq v4, v0, :cond_5

    if-gt v4, v2, :cond_5

    .line 6
    invoke-static {}, Lio/nayuki/qrcodegen/QrCode$Ecc;->values()[Lio/nayuki/qrcodegen/QrCode$Ecc;

    move-result-object p3

    array-length v0, p3

    const/4 v2, 0x0

    move v5, v2

    :goto_1
    if-ge v5, v0, :cond_1

    aget-object v6, p3, v5

    if-eqz p5, :cond_0

    .line 7
    invoke-static {p2, v6}, Lio/nayuki/qrcodegen/QrCode;->getNumDataCodewords(ILio/nayuki/qrcodegen/QrCode$Ecc;)I

    move-result v7

    mul-int/2addr v7, v3

    if-gt v4, v7, :cond_0

    move-object p1, v6

    :cond_0
    add-int/lit8 v5, v5, 0x1

    goto :goto_1

    .line 8
    :cond_1
    new-instance p3, Lio/nayuki/qrcodegen/BitBuffer;

    invoke-direct {p3}, Lio/nayuki/qrcodegen/BitBuffer;-><init>()V

    .line 9
    invoke-interface {p0}, Ljava/util/List;->iterator()Ljava/util/Iterator;

    move-result-object p0

    :goto_2
    invoke-interface {p0}, Ljava/util/Iterator;->hasNext()Z

    move-result p5

    const/4 v0, 0x4

    if-eqz p5, :cond_2

    invoke-interface {p0}, Ljava/util/Iterator;->next()Ljava/lang/Object;

    move-result-object p5

    check-cast p5, Lio/nayuki/qrcodegen/QrSegment;

    .line 10
    iget-object v4, p5, Lio/nayuki/qrcodegen/QrSegment;->mode:Lio/nayuki/qrcodegen/QrSegment$Mode;

    iget v4, v4, Lio/nayuki/qrcodegen/QrSegment$Mode;->modeBits:I

    invoke-virtual {p3, v4, v0}, Lio/nayuki/qrcodegen/BitBuffer;->appendBits(II)V

    .line 11
    iget v0, p5, Lio/nayuki/qrcodegen/QrSegment;->numChars:I

    iget-object v4, p5, Lio/nayuki/qrcodegen/QrSegment;->mode:Lio/nayuki/qrcodegen/QrSegment$Mode;

    invoke-virtual {v4, p2}, Lio/nayuki/qrcodegen/QrSegment$Mode;->numCharCountBits(I)I

    move-result v4

    invoke-virtual {p3, v0, v4}, Lio/nayuki/qrcodegen/BitBuffer;->appendBits(II)V

    .line 12
    iget-object p5, p5, Lio/nayuki/qrcodegen/QrSegment;->data:Lio/nayuki/qrcodegen/BitBuffer;

    invoke-virtual {p3, p5}, Lio/nayuki/qrcodegen/BitBuffer;->appendData(Lio/nayuki/qrcodegen/BitBuffer;)V

    goto :goto_2

    .line 13
    :cond_2
    invoke-static {p2, p1}, Lio/nayuki/qrcodegen/QrCode;->getNumDataCodewords(ILio/nayuki/qrcodegen/QrCode$Ecc;)I

    move-result p0

    mul-int/2addr p0, v3

    .line 14
    invoke-virtual {p3}, Lio/nayuki/qrcodegen/BitBuffer;->bitLength()I

    move-result p5

    sub-int p5, p0, p5

    invoke-static {v0, p5}, Ljava/lang/Math;->min(II)I

    move-result p5

    invoke-virtual {p3, v2, p5}, Lio/nayuki/qrcodegen/BitBuffer;->appendBits(II)V

    .line 15
    invoke-virtual {p3}, Lio/nayuki/qrcodegen/BitBuffer;->bitLength()I

    move-result p5

    rem-int/2addr p5, v3

    rsub-int/lit8 p5, p5, 0x8

    rem-int/2addr p5, v3

    invoke-virtual {p3, v2, p5}, Lio/nayuki/qrcodegen/BitBuffer;->appendBits(II)V

    const/16 p5, 0xec

    .line 16
    :goto_3
    invoke-virtual {p3}, Lio/nayuki/qrcodegen/BitBuffer;->bitLength()I

    move-result v0

    if-ge v0, p0, :cond_3

    .line 17
    invoke-virtual {p3, p5, v3}, Lio/nayuki/qrcodegen/BitBuffer;->appendBits(II)V

    xor-int/lit16 p5, p5, 0xfd

    goto :goto_3

    .line 18
    :cond_3
    invoke-virtual {p3}, Lio/nayuki/qrcodegen/BitBuffer;->bitLength()I

    move-result p0

    div-int/2addr p0, v3

    new-array p0, p0, [B

    .line 19
    :goto_4
    invoke-virtual {p3}, Lio/nayuki/qrcodegen/BitBuffer;->bitLength()I

    move-result p5

    if-ge v2, p5, :cond_4

    ushr-int/lit8 p5, v2, 0x3

    .line 20
    aget-byte v0, p0, p5

    invoke-virtual {p3, v2}, Lio/nayuki/qrcodegen/BitBuffer;->getBit(I)I

    move-result v3

    and-int/lit8 v4, v2, 0x7

    rsub-int/lit8 v4, v4, 0x7

    shl-int/2addr v3, v4

    or-int/2addr v0, v3

    int-to-byte v0, v0

    aput-byte v0, p0, p5

    add-int/lit8 v2, v2, 0x1

    goto :goto_4

    .line 21
    :cond_4
    new-instance p3, Lio/nayuki/qrcodegen/QrCode;

    invoke-direct {p3, p2, p1, p0, p4}, Lio/nayuki/qrcodegen/QrCode;-><init>(ILio/nayuki/qrcodegen/QrCode$Ecc;[BI)V

    return-object p3

    :cond_5
    if-lt p2, p3, :cond_7

    if-eq v4, v0, :cond_6

    .line 22
    invoke-static {v4}, Ljava/lang/Integer;->valueOf(I)Ljava/lang/Integer;

    move-result-object p0

    invoke-static {v2}, Ljava/lang/Integer;->valueOf(I)Ljava/lang/Integer;

    move-result-object p1

    filled-new-array {p0, p1}, [Ljava/lang/Object;

    move-result-object p0

    const-string p1, "Data length = %d bits, Max capacity = %d bits"

    invoke-static {p1, p0}, Ljava/lang/String;->format(Ljava/lang/String;[Ljava/lang/Object;)Ljava/lang/String;

    move-result-object p0

    goto :goto_5

    .line 23
    :cond_6
    const-string p0, "Segment too long"

    .line 24
    :goto_5
    new-instance p1, Lio/nayuki/qrcodegen/DataTooLongException;

    invoke-direct {p1, p0}, Lio/nayuki/qrcodegen/DataTooLongException;-><init>(Ljava/lang/String;)V

    throw p1

    :cond_7
    add-int/lit8 p2, p2, 0x1

    goto/16 :goto_0

    .line 25
    :cond_8
    new-instance p0, Ljava/lang/IllegalArgumentException;

    const-string p1, "Invalid value"

    invoke-direct {p0, p1}, Ljava/lang/IllegalArgumentException;-><init>(Ljava/lang/String;)V

    throw p0
.end method

.method public static encodeText(Ljava/lang/CharSequence;Lio/nayuki/qrcodegen/QrCode$Ecc;)Lio/nayuki/qrcodegen/QrCode;
    .locals 0

    invoke-static {p0}, Ljava/util/Objects;->requireNonNull(Ljava/lang/Object;)Ljava/lang/Object;

    invoke-static {p1}, Ljava/util/Objects;->requireNonNull(Ljava/lang/Object;)Ljava/lang/Object;

    invoke-static {p0}, Lio/nayuki/qrcodegen/QrSegment;->makeSegments(Ljava/lang/CharSequence;)Ljava/util/List;

    move-result-object p0

    invoke-static {p0, p1}, Lio/nayuki/qrcodegen/QrCode;->encodeSegments(Ljava/util/List;Lio/nayuki/qrcodegen/QrCode$Ecc;)Lio/nayuki/qrcodegen/QrCode;

    move-result-object p0

    return-object p0
.end method

.method private finderPenaltyAddHistory(I[I)V
    .locals 3

    const/4 v0, 0x0

    aget v1, p2, v0

    if-nez v1, :cond_0

    iget v1, p0, Lio/nayuki/qrcodegen/QrCode;->size:I

    add-int/2addr p1, v1

    :cond_0
    array-length v1, p2

    const/4 v2, 0x1

    sub-int/2addr v1, v2

    invoke-static {p2, v0, p2, v2, v1}, Ljava/lang/System;->arraycopy(Ljava/lang/Object;ILjava/lang/Object;II)V

    aput p1, p2, v0

    return-void
.end method

.method private finderPenaltyCountPatterns([I)I
    .locals 7

    const/4 v0, 0x1

    aget v1, p1, v0

    const/4 v2, 0x0

    if-lez v1, :cond_0

    const/4 v3, 0x2

    aget v3, p1, v3

    if-ne v3, v1, :cond_0

    const/4 v3, 0x3

    aget v3, p1, v3

    mul-int/lit8 v4, v1, 0x3

    if-ne v3, v4, :cond_0

    const/4 v3, 0x4

    aget v3, p1, v3

    if-ne v3, v1, :cond_0

    const/4 v3, 0x5

    aget v3, p1, v3

    if-ne v3, v1, :cond_0

    move v3, v0

    goto :goto_0

    :cond_0
    move v3, v2

    :goto_0
    const/4 v4, 0x6

    if-eqz v3, :cond_1

    aget v5, p1, v2

    mul-int/lit8 v6, v1, 0x4

    if-lt v5, v6, :cond_1

    aget v5, p1, v4

    if-lt v5, v1, :cond_1

    move v5, v0

    goto :goto_1

    :cond_1
    move v5, v2

    :goto_1
    if-eqz v3, :cond_2

    aget v3, p1, v4

    mul-int/lit8 v4, v1, 0x4

    if-lt v3, v4, :cond_2

    aget p1, p1, v2

    if-lt p1, v1, :cond_2

    goto :goto_2

    :cond_2
    move v0, v2

    :goto_2
    add-int/2addr v5, v0

    return v5
.end method

.method private finderPenaltyTerminateAndCount(ZI[I)I
    .locals 0

    if-eqz p1, :cond_0

    invoke-direct {p0, p2, p3}, Lio/nayuki/qrcodegen/QrCode;->finderPenaltyAddHistory(I[I)V

    const/4 p2, 0x0

    :cond_0
    iget p1, p0, Lio/nayuki/qrcodegen/QrCode;->size:I

    add-int/2addr p2, p1

    invoke-direct {p0, p2, p3}, Lio/nayuki/qrcodegen/QrCode;->finderPenaltyAddHistory(I[I)V

    invoke-direct {p0, p3}, Lio/nayuki/qrcodegen/QrCode;->finderPenaltyCountPatterns([I)I

    move-result p1

    return p1
.end method

.method private getAlignmentPatternPositions()[I
    .locals 6

    iget v0, p0, Lio/nayuki/qrcodegen/QrCode;->version:I

    const/4 v1, 0x0

    const/4 v2, 0x1

    if-ne v0, v2, :cond_0

    new-array v0, v1, [I

    return-object v0

    :cond_0
    div-int/lit8 v3, v0, 0x7

    add-int/lit8 v4, v3, 0x2

    mul-int/lit8 v0, v0, 0x8

    mul-int/lit8 v5, v4, 0x3

    add-int/2addr v5, v0

    add-int/lit8 v5, v5, 0x5

    mul-int/lit8 v0, v4, 0x4

    add-int/lit8 v0, v0, -0x4

    div-int/2addr v5, v0

    mul-int/lit8 v5, v5, 0x2

    new-array v0, v4, [I

    const/4 v4, 0x6

    aput v4, v0, v1

    add-int/2addr v3, v2

    iget v1, p0, Lio/nayuki/qrcodegen/QrCode;->size:I

    add-int/lit8 v1, v1, -0x7

    :goto_0
    if-lt v3, v2, :cond_1

    aput v1, v0, v3

    add-int/lit8 v3, v3, -0x1

    sub-int/2addr v1, v5

    goto :goto_0

    :cond_1
    return-object v0
.end method

.method public static getBit(II)Z
    .locals 0

    ushr-int/2addr p0, p1

    const/4 p1, 0x1

    and-int/2addr p0, p1

    if-eqz p0, :cond_0

    goto :goto_0

    :cond_0
    const/4 p1, 0x0

    :goto_0
    return p1
.end method

.method public static getNumDataCodewords(ILio/nayuki/qrcodegen/QrCode$Ecc;)I
    .locals 3

    invoke-static {p0}, Lio/nayuki/qrcodegen/QrCode;->getNumRawDataModules(I)I

    move-result v0

    div-int/lit8 v0, v0, 0x8

    sget-object v1, Lio/nayuki/qrcodegen/QrCode;->ECC_CODEWORDS_PER_BLOCK:[[B

    invoke-virtual {p1}, Ljava/lang/Enum;->ordinal()I

    move-result v2

    aget-object v1, v1, v2

    aget-byte v1, v1, p0

    sget-object v2, Lio/nayuki/qrcodegen/QrCode;->NUM_ERROR_CORRECTION_BLOCKS:[[B

    invoke-virtual {p1}, Ljava/lang/Enum;->ordinal()I

    move-result p1

    aget-object p1, v2, p1

    aget-byte p0, p1, p0

    mul-int/2addr v1, p0

    sub-int/2addr v0, v1

    return v0
.end method

.method private static getNumRawDataModules(I)I
    .locals 4

    const/4 v0, 0x1

    if-lt p0, v0, :cond_1

    const/16 v1, 0x28

    if-gt p0, v1, :cond_1

    mul-int/lit8 v2, p0, 0x4

    add-int/lit8 v3, v2, 0x11

    mul-int/2addr v3, v3

    add-int/lit16 v3, v3, -0xdf

    add-int/2addr v2, v0

    const/4 v0, 0x2

    mul-int/2addr v2, v0

    sub-int/2addr v3, v2

    if-lt p0, v0, :cond_0

    div-int/lit8 v0, p0, 0x7

    add-int/lit8 v2, v0, 0x1

    mul-int/2addr v2, v2

    mul-int/lit8 v2, v2, 0x19

    sub-int/2addr v3, v2

    mul-int/2addr v0, v1

    sub-int/2addr v3, v0

    const/4 v0, 0x7

    if-lt p0, v0, :cond_0

    add-int/lit8 v3, v3, -0x24

    :cond_0
    return v3

    :cond_1
    new-instance p0, Ljava/lang/IllegalArgumentException;

    const-string v0, "Version number out of range"

    invoke-direct {p0, v0}, Ljava/lang/IllegalArgumentException;-><init>(Ljava/lang/String;)V

    throw p0
.end method

.method private getPenaltyScore()I
    .locals 11

    const/4 v0, 0x0

    move v1, v0

    move v2, v1

    :goto_0
    iget v3, p0, Lio/nayuki/qrcodegen/QrCode;->size:I

    const/4 v4, 0x7

    const/4 v5, 0x5

    const/4 v6, 0x1

    if-ge v1, v3, :cond_5

    new-array v3, v4, [I

    move v4, v0

    move v7, v4

    move v8, v7

    :goto_1
    iget v9, p0, Lio/nayuki/qrcodegen/QrCode;->size:I

    if-ge v4, v9, :cond_4

    iget-object v9, p0, Lio/nayuki/qrcodegen/QrCode;->modules:[[Z

    aget-object v9, v9, v1

    aget-boolean v9, v9, v4

    if-ne v9, v7, :cond_1

    add-int/lit8 v8, v8, 0x1

    if-ne v8, v5, :cond_0

    add-int/lit8 v2, v2, 0x3

    goto :goto_2

    :cond_0
    if-le v8, v5, :cond_3

    add-int/lit8 v2, v2, 0x1

    goto :goto_2

    :cond_1
    invoke-direct {p0, v8, v3}, Lio/nayuki/qrcodegen/QrCode;->finderPenaltyAddHistory(I[I)V

    if-nez v7, :cond_2

    invoke-direct {p0, v3}, Lio/nayuki/qrcodegen/QrCode;->finderPenaltyCountPatterns([I)I

    move-result v7

    mul-int/lit8 v7, v7, 0x28

    add-int/2addr v2, v7

    :cond_2
    iget-object v7, p0, Lio/nayuki/qrcodegen/QrCode;->modules:[[Z

    aget-object v7, v7, v1

    aget-boolean v7, v7, v4

    move v8, v6

    :cond_3
    :goto_2
    add-int/lit8 v4, v4, 0x1

    goto :goto_1

    :cond_4
    invoke-direct {p0, v7, v8, v3}, Lio/nayuki/qrcodegen/QrCode;->finderPenaltyTerminateAndCount(ZI[I)I

    move-result v3

    mul-int/lit8 v3, v3, 0x28

    add-int/2addr v2, v3

    add-int/lit8 v1, v1, 0x1

    goto :goto_0

    :cond_5
    move v1, v0

    :goto_3
    iget v3, p0, Lio/nayuki/qrcodegen/QrCode;->size:I

    if-ge v1, v3, :cond_b

    new-array v3, v4, [I

    move v7, v0

    move v8, v7

    move v9, v8

    :goto_4
    iget v10, p0, Lio/nayuki/qrcodegen/QrCode;->size:I

    if-ge v7, v10, :cond_a

    iget-object v10, p0, Lio/nayuki/qrcodegen/QrCode;->modules:[[Z

    aget-object v10, v10, v7

    aget-boolean v10, v10, v1

    if-ne v10, v8, :cond_7

    add-int/lit8 v9, v9, 0x1

    if-ne v9, v5, :cond_6

    add-int/lit8 v2, v2, 0x3

    goto :goto_5

    :cond_6
    if-le v9, v5, :cond_9

    add-int/lit8 v2, v2, 0x1

    goto :goto_5

    :cond_7
    invoke-direct {p0, v9, v3}, Lio/nayuki/qrcodegen/QrCode;->finderPenaltyAddHistory(I[I)V

    if-nez v8, :cond_8

    invoke-direct {p0, v3}, Lio/nayuki/qrcodegen/QrCode;->finderPenaltyCountPatterns([I)I

    move-result v8

    mul-int/lit8 v8, v8, 0x28

    add-int/2addr v2, v8

    :cond_8
    iget-object v8, p0, Lio/nayuki/qrcodegen/QrCode;->modules:[[Z

    aget-object v8, v8, v7

    aget-boolean v8, v8, v1

    move v9, v6

    :cond_9
    :goto_5
    add-int/lit8 v7, v7, 0x1

    goto :goto_4

    :cond_a
    invoke-direct {p0, v8, v9, v3}, Lio/nayuki/qrcodegen/QrCode;->finderPenaltyTerminateAndCount(ZI[I)I

    move-result v3

    mul-int/lit8 v3, v3, 0x28

    add-int/2addr v2, v3

    add-int/lit8 v1, v1, 0x1

    goto :goto_3

    :cond_b
    move v1, v0

    :goto_6
    iget v3, p0, Lio/nayuki/qrcodegen/QrCode;->size:I

    sub-int/2addr v3, v6

    if-ge v1, v3, :cond_e

    move v3, v0

    :goto_7
    iget v4, p0, Lio/nayuki/qrcodegen/QrCode;->size:I

    sub-int/2addr v4, v6

    if-ge v3, v4, :cond_d

    iget-object v4, p0, Lio/nayuki/qrcodegen/QrCode;->modules:[[Z

    aget-object v5, v4, v1

    aget-boolean v7, v5, v3

    add-int/lit8 v8, v3, 0x1

    aget-boolean v5, v5, v8

    if-ne v7, v5, :cond_c

    add-int/lit8 v5, v1, 0x1

    aget-object v4, v4, v5

    aget-boolean v3, v4, v3

    if-ne v7, v3, :cond_c

    aget-boolean v3, v4, v8

    if-ne v7, v3, :cond_c

    add-int/lit8 v2, v2, 0x3

    :cond_c
    move v3, v8

    goto :goto_7

    :cond_d
    add-int/lit8 v1, v1, 0x1

    goto :goto_6

    :cond_e
    iget-object v1, p0, Lio/nayuki/qrcodegen/QrCode;->modules:[[Z

    array-length v3, v1

    move v4, v0

    move v5, v4

    :goto_8
    if-ge v4, v3, :cond_11

    aget-object v7, v1, v4

    array-length v8, v7

    move v9, v0

    :goto_9
    if-ge v9, v8, :cond_10

    aget-boolean v10, v7, v9

    if-eqz v10, :cond_f

    add-int/lit8 v5, v5, 0x1

    :cond_f
    add-int/lit8 v9, v9, 0x1

    goto :goto_9

    :cond_10
    add-int/lit8 v4, v4, 0x1

    goto :goto_8

    :cond_11
    iget v0, p0, Lio/nayuki/qrcodegen/QrCode;->size:I

    mul-int/2addr v0, v0

    mul-int/lit8 v5, v5, 0x14

    mul-int/lit8 v1, v0, 0xa

    sub-int/2addr v5, v1

    invoke-static {v5}, Ljava/lang/Math;->abs(I)I

    move-result v1

    add-int/2addr v1, v0

    sub-int/2addr v1, v6

    div-int/2addr v1, v0

    sub-int/2addr v1, v6

    mul-int/lit8 v1, v1, 0xa

    add-int/2addr v1, v2

    return v1
.end method

.method private static reedSolomonComputeDivisor(I)[B
    .locals 9

    const/4 v0, 0x1

    if-lt p0, v0, :cond_3

    const/16 v1, 0xff

    if-gt p0, v1, :cond_3

    new-array v2, p0, [B

    add-int/lit8 v3, p0, -0x1

    aput-byte v0, v2, v3

    const/4 v3, 0x0

    move v4, v3

    :goto_0
    if-ge v4, p0, :cond_2

    move v5, v3

    :goto_1
    if-ge v5, p0, :cond_1

    aget-byte v6, v2, v5

    and-int/2addr v6, v1

    invoke-static {v6, v0}, Lio/nayuki/qrcodegen/QrCode;->reedSolomonMultiply(II)I

    move-result v6

    int-to-byte v6, v6

    aput-byte v6, v2, v5

    add-int/lit8 v7, v5, 0x1

    if-ge v7, p0, :cond_0

    aget-byte v8, v2, v7

    xor-int/2addr v6, v8

    int-to-byte v6, v6

    aput-byte v6, v2, v5

    :cond_0
    move v5, v7

    goto :goto_1

    :cond_1
    const/4 v5, 0x2

    invoke-static {v0, v5}, Lio/nayuki/qrcodegen/QrCode;->reedSolomonMultiply(II)I

    move-result v0

    add-int/lit8 v4, v4, 0x1

    goto :goto_0

    :cond_2
    return-object v2

    :cond_3
    new-instance p0, Ljava/lang/IllegalArgumentException;

    const-string v0, "Degree out of range"

    invoke-direct {p0, v0}, Ljava/lang/IllegalArgumentException;-><init>(Ljava/lang/String;)V

    throw p0
.end method

.method private static reedSolomonComputeRemainder([B[B)[B
    .locals 9

    invoke-static {p0}, Ljava/util/Objects;->requireNonNull(Ljava/lang/Object;)Ljava/lang/Object;

    invoke-static {p1}, Ljava/util/Objects;->requireNonNull(Ljava/lang/Object;)Ljava/lang/Object;

    array-length v0, p1

    new-array v1, v0, [B

    array-length v2, p0

    const/4 v3, 0x0

    move v4, v3

    :goto_0
    if-ge v4, v2, :cond_1

    aget-byte v5, p0, v4

    aget-byte v6, v1, v3

    xor-int/2addr v5, v6

    and-int/lit16 v5, v5, 0xff

    add-int/lit8 v6, v0, -0x1

    const/4 v7, 0x1

    invoke-static {v1, v7, v1, v3, v6}, Ljava/lang/System;->arraycopy(Ljava/lang/Object;ILjava/lang/Object;II)V

    aput-byte v3, v1, v6

    move v6, v3

    :goto_1
    if-ge v6, v0, :cond_0

    aget-byte v7, v1, v6

    aget-byte v8, p1, v6

    and-int/lit16 v8, v8, 0xff

    invoke-static {v8, v5}, Lio/nayuki/qrcodegen/QrCode;->reedSolomonMultiply(II)I

    move-result v8

    xor-int/2addr v7, v8

    int-to-byte v7, v7

    aput-byte v7, v1, v6

    add-int/lit8 v6, v6, 0x1

    goto :goto_1

    :cond_0
    add-int/lit8 v4, v4, 0x1

    goto :goto_0

    :cond_1
    return-object v1
.end method

.method private static reedSolomonMultiply(II)I
    .locals 3

    const/4 v0, 0x7

    const/4 v1, 0x0

    :goto_0
    if-ltz v0, :cond_0

    shl-int/lit8 v2, v1, 0x1

    ushr-int/lit8 v1, v1, 0x7

    mul-int/lit16 v1, v1, 0x11d

    xor-int/2addr v1, v2

    ushr-int v2, p1, v0

    and-int/lit8 v2, v2, 0x1

    mul-int/2addr v2, p0

    xor-int/2addr v1, v2

    add-int/lit8 v0, v0, -0x1

    goto :goto_0

    :cond_0
    return v1
.end method

.method private setFunctionModule(IIZ)V
    .locals 1

    iget-object v0, p0, Lio/nayuki/qrcodegen/QrCode;->modules:[[Z

    aget-object v0, v0, p2

    aput-boolean p3, v0, p1

    iget-object p3, p0, Lio/nayuki/qrcodegen/QrCode;->isFunction:[[Z

    aget-object p2, p3, p2

    const/4 p3, 0x1

    aput-boolean p3, p2, p1

    return-void
.end method


# virtual methods
.method public getModule(II)Z
    .locals 1

    if-ltz p1, :cond_0

    iget v0, p0, Lio/nayuki/qrcodegen/QrCode;->size:I

    if-ge p1, v0, :cond_0

    if-ltz p2, :cond_0

    if-ge p2, v0, :cond_0

    iget-object v0, p0, Lio/nayuki/qrcodegen/QrCode;->modules:[[Z

    aget-object p2, v0, p2

    aget-boolean p1, p2, p1

    if-eqz p1, :cond_0

    const/4 p1, 0x1

    goto :goto_0

    :cond_0
    const/4 p1, 0x0

    :goto_0
    return p1
.end method
