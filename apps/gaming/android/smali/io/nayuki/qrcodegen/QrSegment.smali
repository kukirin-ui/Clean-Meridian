.class public final Lio/nayuki/qrcodegen/QrSegment;
.super Ljava/lang/Object;
.source "SourceFile"


# annotations
.annotation system Ldalvik/annotation/MemberClasses;
    value = {
        Lio/nayuki/qrcodegen/QrSegment$Mode;
    }
.end annotation


# static fields
.field static final ALPHANUMERIC_CHARSET:Ljava/lang/String; = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ $%*+-./:"

.field private static final ALPHANUMERIC_REGEX:Ljava/util/regex/Pattern;

.field private static final NUMERIC_REGEX:Ljava/util/regex/Pattern;


# instance fields
.field final data:Lio/nayuki/qrcodegen/BitBuffer;

.field public final mode:Lio/nayuki/qrcodegen/QrSegment$Mode;

.field public final numChars:I


# direct methods
.method static constructor <clinit>()V
    .locals 1

    const-string v0, "[0-9]*"

    invoke-static {v0}, Ljava/util/regex/Pattern;->compile(Ljava/lang/String;)Ljava/util/regex/Pattern;

    move-result-object v0

    sput-object v0, Lio/nayuki/qrcodegen/QrSegment;->NUMERIC_REGEX:Ljava/util/regex/Pattern;

    const-string v0, "[A-Z0-9 $%*+./:-]*"

    invoke-static {v0}, Ljava/util/regex/Pattern;->compile(Ljava/lang/String;)Ljava/util/regex/Pattern;

    move-result-object v0

    sput-object v0, Lio/nayuki/qrcodegen/QrSegment;->ALPHANUMERIC_REGEX:Ljava/util/regex/Pattern;

    return-void
.end method

.method public constructor <init>(Lio/nayuki/qrcodegen/QrSegment$Mode;ILio/nayuki/qrcodegen/BitBuffer;)V
    .locals 0

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    invoke-static {p1}, Ljava/util/Objects;->requireNonNull(Ljava/lang/Object;)Ljava/lang/Object;

    iput-object p1, p0, Lio/nayuki/qrcodegen/QrSegment;->mode:Lio/nayuki/qrcodegen/QrSegment$Mode;

    invoke-static {p3}, Ljava/util/Objects;->requireNonNull(Ljava/lang/Object;)Ljava/lang/Object;

    if-ltz p2, :cond_0

    iput p2, p0, Lio/nayuki/qrcodegen/QrSegment;->numChars:I

    invoke-virtual {p3}, Lio/nayuki/qrcodegen/BitBuffer;->clone()Lio/nayuki/qrcodegen/BitBuffer;

    move-result-object p1

    iput-object p1, p0, Lio/nayuki/qrcodegen/QrSegment;->data:Lio/nayuki/qrcodegen/BitBuffer;

    return-void

    :cond_0
    new-instance p1, Ljava/lang/IllegalArgumentException;

    const-string p2, "Invalid value"

    invoke-direct {p1, p2}, Ljava/lang/IllegalArgumentException;-><init>(Ljava/lang/String;)V

    throw p1
.end method

.method public static getTotalBits(Ljava/util/List;I)I
    .locals 9
    .annotation system Ldalvik/annotation/Signature;
        value = {
            "(",
            "Ljava/util/List<",
            "Lio/nayuki/qrcodegen/QrSegment;",
            ">;I)I"
        }
    .end annotation

    invoke-static {p0}, Ljava/util/Objects;->requireNonNull(Ljava/lang/Object;)Ljava/lang/Object;

    invoke-interface {p0}, Ljava/util/List;->iterator()Ljava/util/Iterator;

    move-result-object p0

    const-wide/16 v0, 0x0

    :cond_0
    invoke-interface {p0}, Ljava/util/Iterator;->hasNext()Z

    move-result v2

    if-eqz v2, :cond_2

    invoke-interface {p0}, Ljava/util/Iterator;->next()Ljava/lang/Object;

    move-result-object v2

    check-cast v2, Lio/nayuki/qrcodegen/QrSegment;

    invoke-static {v2}, Ljava/util/Objects;->requireNonNull(Ljava/lang/Object;)Ljava/lang/Object;

    iget-object v3, v2, Lio/nayuki/qrcodegen/QrSegment;->mode:Lio/nayuki/qrcodegen/QrSegment$Mode;

    invoke-virtual {v3, p1}, Lio/nayuki/qrcodegen/QrSegment$Mode;->numCharCountBits(I)I

    move-result v3

    iget v4, v2, Lio/nayuki/qrcodegen/QrSegment;->numChars:I

    const/4 v5, 0x1

    shl-int/2addr v5, v3

    const/4 v6, -0x1

    if-lt v4, v5, :cond_1

    return v6

    :cond_1
    const-wide/16 v4, 0x4

    int-to-long v7, v3

    add-long/2addr v7, v4

    iget-object v2, v2, Lio/nayuki/qrcodegen/QrSegment;->data:Lio/nayuki/qrcodegen/BitBuffer;

    invoke-virtual {v2}, Lio/nayuki/qrcodegen/BitBuffer;->bitLength()I

    move-result v2

    int-to-long v2, v2

    add-long/2addr v7, v2

    add-long/2addr v0, v7

    const-wide/32 v2, 0x7fffffff

    cmp-long v2, v0, v2

    if-lez v2, :cond_0

    return v6

    :cond_2
    long-to-int p0, v0

    return p0
.end method

.method public static isAlphanumeric(Ljava/lang/CharSequence;)Z
    .locals 1

    sget-object v0, Lio/nayuki/qrcodegen/QrSegment;->ALPHANUMERIC_REGEX:Ljava/util/regex/Pattern;

    invoke-virtual {v0, p0}, Ljava/util/regex/Pattern;->matcher(Ljava/lang/CharSequence;)Ljava/util/regex/Matcher;

    move-result-object p0

    invoke-virtual {p0}, Ljava/util/regex/Matcher;->matches()Z

    move-result p0

    return p0
.end method

.method public static isNumeric(Ljava/lang/CharSequence;)Z
    .locals 1

    sget-object v0, Lio/nayuki/qrcodegen/QrSegment;->NUMERIC_REGEX:Ljava/util/regex/Pattern;

    invoke-virtual {v0, p0}, Ljava/util/regex/Pattern;->matcher(Ljava/lang/CharSequence;)Ljava/util/regex/Matcher;

    move-result-object p0

    invoke-virtual {p0}, Ljava/util/regex/Matcher;->matches()Z

    move-result p0

    return p0
.end method

.method public static makeAlphanumeric(Ljava/lang/CharSequence;)Lio/nayuki/qrcodegen/QrSegment;
    .locals 5

    invoke-static {p0}, Ljava/util/Objects;->requireNonNull(Ljava/lang/Object;)Ljava/lang/Object;

    invoke-static {p0}, Lio/nayuki/qrcodegen/QrSegment;->isAlphanumeric(Ljava/lang/CharSequence;)Z

    move-result v0

    if-eqz v0, :cond_2

    new-instance v0, Lio/nayuki/qrcodegen/BitBuffer;

    invoke-direct {v0}, Lio/nayuki/qrcodegen/BitBuffer;-><init>()V

    const/4 v1, 0x0

    :goto_0
    invoke-interface {p0}, Ljava/lang/CharSequence;->length()I

    move-result v2

    add-int/lit8 v2, v2, -0x2

    const-string v3, "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ $%*+-./:"

    if-gt v1, v2, :cond_0

    invoke-interface {p0, v1}, Ljava/lang/CharSequence;->charAt(I)C

    move-result v2

    invoke-virtual {v3, v2}, Ljava/lang/String;->indexOf(I)I

    move-result v2

    mul-int/lit8 v2, v2, 0x2d

    add-int/lit8 v4, v1, 0x1

    invoke-interface {p0, v4}, Ljava/lang/CharSequence;->charAt(I)C

    move-result v4

    invoke-virtual {v3, v4}, Ljava/lang/String;->indexOf(I)I

    move-result v3

    add-int/2addr v3, v2

    const/16 v2, 0xb

    invoke-virtual {v0, v3, v2}, Lio/nayuki/qrcodegen/BitBuffer;->appendBits(II)V

    add-int/lit8 v1, v1, 0x2

    goto :goto_0

    :cond_0
    invoke-interface {p0}, Ljava/lang/CharSequence;->length()I

    move-result v2

    if-ge v1, v2, :cond_1

    invoke-interface {p0, v1}, Ljava/lang/CharSequence;->charAt(I)C

    move-result v1

    invoke-virtual {v3, v1}, Ljava/lang/String;->indexOf(I)I

    move-result v1

    const/4 v2, 0x6

    invoke-virtual {v0, v1, v2}, Lio/nayuki/qrcodegen/BitBuffer;->appendBits(II)V

    :cond_1
    new-instance v1, Lio/nayuki/qrcodegen/QrSegment;

    sget-object v2, Lio/nayuki/qrcodegen/QrSegment$Mode;->ALPHANUMERIC:Lio/nayuki/qrcodegen/QrSegment$Mode;

    invoke-interface {p0}, Ljava/lang/CharSequence;->length()I

    move-result p0

    invoke-direct {v1, v2, p0, v0}, Lio/nayuki/qrcodegen/QrSegment;-><init>(Lio/nayuki/qrcodegen/QrSegment$Mode;ILio/nayuki/qrcodegen/BitBuffer;)V

    return-object v1

    :cond_2
    new-instance p0, Ljava/lang/IllegalArgumentException;

    const-string v0, "String contains unencodable characters in alphanumeric mode"

    invoke-direct {p0, v0}, Ljava/lang/IllegalArgumentException;-><init>(Ljava/lang/String;)V

    throw p0
.end method

.method public static makeBytes([B)Lio/nayuki/qrcodegen/QrSegment;
    .locals 5

    invoke-static {p0}, Ljava/util/Objects;->requireNonNull(Ljava/lang/Object;)Ljava/lang/Object;

    new-instance v0, Lio/nayuki/qrcodegen/BitBuffer;

    invoke-direct {v0}, Lio/nayuki/qrcodegen/BitBuffer;-><init>()V

    array-length v1, p0

    const/4 v2, 0x0

    :goto_0
    if-ge v2, v1, :cond_0

    aget-byte v3, p0, v2

    and-int/lit16 v3, v3, 0xff

    const/16 v4, 0x8

    invoke-virtual {v0, v3, v4}, Lio/nayuki/qrcodegen/BitBuffer;->appendBits(II)V

    add-int/lit8 v2, v2, 0x1

    goto :goto_0

    :cond_0
    new-instance v1, Lio/nayuki/qrcodegen/QrSegment;

    sget-object v2, Lio/nayuki/qrcodegen/QrSegment$Mode;->BYTE:Lio/nayuki/qrcodegen/QrSegment$Mode;

    array-length p0, p0

    invoke-direct {v1, v2, p0, v0}, Lio/nayuki/qrcodegen/QrSegment;-><init>(Lio/nayuki/qrcodegen/QrSegment$Mode;ILio/nayuki/qrcodegen/BitBuffer;)V

    return-object v1
.end method

.method public static makeEci(I)Lio/nayuki/qrcodegen/QrSegment;
    .locals 3

    new-instance v0, Lio/nayuki/qrcodegen/BitBuffer;

    invoke-direct {v0}, Lio/nayuki/qrcodegen/BitBuffer;-><init>()V

    const-string v1, "ECI assignment value out of range"

    if-ltz p0, :cond_3

    const/16 v2, 0x80

    if-ge p0, v2, :cond_0

    const/16 v1, 0x8

    invoke-virtual {v0, p0, v1}, Lio/nayuki/qrcodegen/BitBuffer;->appendBits(II)V

    goto :goto_0

    :cond_0
    const/16 v2, 0x4000

    if-ge p0, v2, :cond_1

    const/4 v1, 0x2

    invoke-virtual {v0, v1, v1}, Lio/nayuki/qrcodegen/BitBuffer;->appendBits(II)V

    const/16 v1, 0xe

    invoke-virtual {v0, p0, v1}, Lio/nayuki/qrcodegen/BitBuffer;->appendBits(II)V

    goto :goto_0

    :cond_1
    const v2, 0xf4240

    if-ge p0, v2, :cond_2

    const/4 v1, 0x6

    const/4 v2, 0x3

    invoke-virtual {v0, v1, v2}, Lio/nayuki/qrcodegen/BitBuffer;->appendBits(II)V

    const/16 v1, 0x15

    invoke-virtual {v0, p0, v1}, Lio/nayuki/qrcodegen/BitBuffer;->appendBits(II)V

    :goto_0
    new-instance p0, Lio/nayuki/qrcodegen/QrSegment;

    sget-object v1, Lio/nayuki/qrcodegen/QrSegment$Mode;->ECI:Lio/nayuki/qrcodegen/QrSegment$Mode;

    const/4 v2, 0x0

    invoke-direct {p0, v1, v2, v0}, Lio/nayuki/qrcodegen/QrSegment;-><init>(Lio/nayuki/qrcodegen/QrSegment$Mode;ILio/nayuki/qrcodegen/BitBuffer;)V

    return-object p0

    :cond_2
    new-instance p0, Ljava/lang/IllegalArgumentException;

    invoke-direct {p0, v1}, Ljava/lang/IllegalArgumentException;-><init>(Ljava/lang/String;)V

    throw p0

    :cond_3
    new-instance p0, Ljava/lang/IllegalArgumentException;

    invoke-direct {p0, v1}, Ljava/lang/IllegalArgumentException;-><init>(Ljava/lang/String;)V

    throw p0
.end method

.method public static makeNumeric(Ljava/lang/CharSequence;)Lio/nayuki/qrcodegen/QrSegment;
    .locals 5

    invoke-static {p0}, Ljava/util/Objects;->requireNonNull(Ljava/lang/Object;)Ljava/lang/Object;

    invoke-static {p0}, Lio/nayuki/qrcodegen/QrSegment;->isNumeric(Ljava/lang/CharSequence;)Z

    move-result v0

    if-eqz v0, :cond_1

    new-instance v0, Lio/nayuki/qrcodegen/BitBuffer;

    invoke-direct {v0}, Lio/nayuki/qrcodegen/BitBuffer;-><init>()V

    const/4 v1, 0x0

    :goto_0
    invoke-interface {p0}, Ljava/lang/CharSequence;->length()I

    move-result v2

    if-ge v1, v2, :cond_0

    invoke-interface {p0}, Ljava/lang/CharSequence;->length()I

    move-result v2

    sub-int/2addr v2, v1

    const/4 v3, 0x3

    invoke-static {v2, v3}, Ljava/lang/Math;->min(II)I

    move-result v2

    add-int v4, v1, v2

    invoke-interface {p0, v1, v4}, Ljava/lang/CharSequence;->subSequence(II)Ljava/lang/CharSequence;

    move-result-object v1

    invoke-interface {v1}, Ljava/lang/CharSequence;->toString()Ljava/lang/String;

    move-result-object v1

    invoke-static {v1}, Ljava/lang/Integer;->parseInt(Ljava/lang/String;)I

    move-result v1

    mul-int/2addr v2, v3

    add-int/lit8 v2, v2, 0x1

    invoke-virtual {v0, v1, v2}, Lio/nayuki/qrcodegen/BitBuffer;->appendBits(II)V

    move v1, v4

    goto :goto_0

    :cond_0
    new-instance v1, Lio/nayuki/qrcodegen/QrSegment;

    sget-object v2, Lio/nayuki/qrcodegen/QrSegment$Mode;->NUMERIC:Lio/nayuki/qrcodegen/QrSegment$Mode;

    invoke-interface {p0}, Ljava/lang/CharSequence;->length()I

    move-result p0

    invoke-direct {v1, v2, p0, v0}, Lio/nayuki/qrcodegen/QrSegment;-><init>(Lio/nayuki/qrcodegen/QrSegment$Mode;ILio/nayuki/qrcodegen/BitBuffer;)V

    return-object v1

    :cond_1
    new-instance p0, Ljava/lang/IllegalArgumentException;

    const-string v0, "String contains non-numeric characters"

    invoke-direct {p0, v0}, Ljava/lang/IllegalArgumentException;-><init>(Ljava/lang/String;)V

    throw p0
.end method

.method public static makeSegments(Ljava/lang/CharSequence;)Ljava/util/List;
    .locals 2
    .annotation system Ldalvik/annotation/Signature;
        value = {
            "(",
            "Ljava/lang/CharSequence;",
            ")",
            "Ljava/util/List<",
            "Lio/nayuki/qrcodegen/QrSegment;",
            ">;"
        }
    .end annotation

    invoke-static {p0}, Ljava/util/Objects;->requireNonNull(Ljava/lang/Object;)Ljava/lang/Object;

    new-instance v0, Ljava/util/ArrayList;

    invoke-direct {v0}, Ljava/util/ArrayList;-><init>()V

    const-string v1, ""

    invoke-virtual {p0, v1}, Ljava/lang/Object;->equals(Ljava/lang/Object;)Z

    move-result v1

    if-eqz v1, :cond_0

    goto :goto_0

    :cond_0
    invoke-static {p0}, Lio/nayuki/qrcodegen/QrSegment;->isNumeric(Ljava/lang/CharSequence;)Z

    move-result v1

    if-eqz v1, :cond_1

    invoke-static {p0}, Lio/nayuki/qrcodegen/QrSegment;->makeNumeric(Ljava/lang/CharSequence;)Lio/nayuki/qrcodegen/QrSegment;

    move-result-object p0

    invoke-virtual {v0, p0}, Ljava/util/ArrayList;->add(Ljava/lang/Object;)Z

    goto :goto_0

    :cond_1
    invoke-static {p0}, Lio/nayuki/qrcodegen/QrSegment;->isAlphanumeric(Ljava/lang/CharSequence;)Z

    move-result v1

    if-eqz v1, :cond_2

    invoke-static {p0}, Lio/nayuki/qrcodegen/QrSegment;->makeAlphanumeric(Ljava/lang/CharSequence;)Lio/nayuki/qrcodegen/QrSegment;

    move-result-object p0

    invoke-virtual {v0, p0}, Ljava/util/ArrayList;->add(Ljava/lang/Object;)Z

    goto :goto_0

    :cond_2
    invoke-interface {p0}, Ljava/lang/CharSequence;->toString()Ljava/lang/String;

    move-result-object p0

    sget-object v1, Ljava/nio/charset/StandardCharsets;->UTF_8:Ljava/nio/charset/Charset;

    invoke-virtual {p0, v1}, Ljava/lang/String;->getBytes(Ljava/nio/charset/Charset;)[B

    move-result-object p0

    invoke-static {p0}, Lio/nayuki/qrcodegen/QrSegment;->makeBytes([B)Lio/nayuki/qrcodegen/QrSegment;

    move-result-object p0

    invoke-virtual {v0, p0}, Ljava/util/ArrayList;->add(Ljava/lang/Object;)Z

    :goto_0
    return-object v0
.end method


# virtual methods
.method public getData()Lio/nayuki/qrcodegen/BitBuffer;
    .locals 1

    iget-object v0, p0, Lio/nayuki/qrcodegen/QrSegment;->data:Lio/nayuki/qrcodegen/BitBuffer;

    invoke-virtual {v0}, Lio/nayuki/qrcodegen/BitBuffer;->clone()Lio/nayuki/qrcodegen/BitBuffer;

    move-result-object v0

    return-object v0
.end method
