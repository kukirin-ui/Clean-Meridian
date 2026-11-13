.class public final enum Lio/nayuki/qrcodegen/QrSegment$Mode;
.super Ljava/lang/Enum;
.source "SourceFile"


# annotations
.annotation system Ldalvik/annotation/EnclosingClass;
    value = Lio/nayuki/qrcodegen/QrSegment;
.end annotation

.annotation system Ldalvik/annotation/InnerClass;
    accessFlags = 0x4019
    name = "Mode"
.end annotation

.annotation system Ldalvik/annotation/Signature;
    value = {
        "Ljava/lang/Enum<",
        "Lio/nayuki/qrcodegen/QrSegment$Mode;",
        ">;"
    }
.end annotation


# static fields
.field private static final synthetic $VALUES:[Lio/nayuki/qrcodegen/QrSegment$Mode;

.field static final synthetic $assertionsDisabled:Z

.field public static final enum ALPHANUMERIC:Lio/nayuki/qrcodegen/QrSegment$Mode;

.field public static final enum BYTE:Lio/nayuki/qrcodegen/QrSegment$Mode;

.field public static final enum ECI:Lio/nayuki/qrcodegen/QrSegment$Mode;

.field public static final enum KANJI:Lio/nayuki/qrcodegen/QrSegment$Mode;

.field public static final enum NUMERIC:Lio/nayuki/qrcodegen/QrSegment$Mode;


# instance fields
.field final modeBits:I

.field private final numBitsCharCount:[I


# direct methods
.method private static synthetic $values()[Lio/nayuki/qrcodegen/QrSegment$Mode;
    .locals 5

    sget-object v0, Lio/nayuki/qrcodegen/QrSegment$Mode;->NUMERIC:Lio/nayuki/qrcodegen/QrSegment$Mode;

    sget-object v1, Lio/nayuki/qrcodegen/QrSegment$Mode;->ALPHANUMERIC:Lio/nayuki/qrcodegen/QrSegment$Mode;

    sget-object v2, Lio/nayuki/qrcodegen/QrSegment$Mode;->BYTE:Lio/nayuki/qrcodegen/QrSegment$Mode;

    sget-object v3, Lio/nayuki/qrcodegen/QrSegment$Mode;->KANJI:Lio/nayuki/qrcodegen/QrSegment$Mode;

    sget-object v4, Lio/nayuki/qrcodegen/QrSegment$Mode;->ECI:Lio/nayuki/qrcodegen/QrSegment$Mode;

    filled-new-array {v0, v1, v2, v3, v4}, [Lio/nayuki/qrcodegen/QrSegment$Mode;

    move-result-object v0

    return-object v0
.end method

.method static constructor <clinit>()V
    .locals 9

    new-instance v0, Lio/nayuki/qrcodegen/QrSegment$Mode;

    const/16 v1, 0xe

    const/16 v2, 0xa

    const/16 v3, 0xc

    filled-new-array {v2, v3, v1}, [I

    move-result-object v1

    const-string v4, "NUMERIC"

    const/4 v5, 0x0

    const/4 v6, 0x1

    invoke-direct {v0, v4, v5, v6, v1}, Lio/nayuki/qrcodegen/QrSegment$Mode;-><init>(Ljava/lang/String;II[I)V

    sput-object v0, Lio/nayuki/qrcodegen/QrSegment$Mode;->NUMERIC:Lio/nayuki/qrcodegen/QrSegment$Mode;

    new-instance v0, Lio/nayuki/qrcodegen/QrSegment$Mode;

    const/16 v1, 0xb

    const/16 v4, 0xd

    const/16 v7, 0x9

    filled-new-array {v7, v1, v4}, [I

    move-result-object v1

    const-string v4, "ALPHANUMERIC"

    const/4 v7, 0x2

    invoke-direct {v0, v4, v6, v7, v1}, Lio/nayuki/qrcodegen/QrSegment$Mode;-><init>(Ljava/lang/String;II[I)V

    sput-object v0, Lio/nayuki/qrcodegen/QrSegment$Mode;->ALPHANUMERIC:Lio/nayuki/qrcodegen/QrSegment$Mode;

    new-instance v0, Lio/nayuki/qrcodegen/QrSegment$Mode;

    const-string v1, "BYTE"

    const/16 v4, 0x8

    const/16 v6, 0x10

    filled-new-array {v4, v6, v6}, [I

    move-result-object v6

    const/4 v8, 0x4

    invoke-direct {v0, v1, v7, v8, v6}, Lio/nayuki/qrcodegen/QrSegment$Mode;-><init>(Ljava/lang/String;II[I)V

    sput-object v0, Lio/nayuki/qrcodegen/QrSegment$Mode;->BYTE:Lio/nayuki/qrcodegen/QrSegment$Mode;

    new-instance v0, Lio/nayuki/qrcodegen/QrSegment$Mode;

    const/4 v1, 0x3

    filled-new-array {v4, v2, v3}, [I

    move-result-object v2

    const-string v3, "KANJI"

    invoke-direct {v0, v3, v1, v4, v2}, Lio/nayuki/qrcodegen/QrSegment$Mode;-><init>(Ljava/lang/String;II[I)V

    sput-object v0, Lio/nayuki/qrcodegen/QrSegment$Mode;->KANJI:Lio/nayuki/qrcodegen/QrSegment$Mode;

    new-instance v0, Lio/nayuki/qrcodegen/QrSegment$Mode;

    const/4 v1, 0x7

    filled-new-array {v5, v5, v5}, [I

    move-result-object v2

    const-string v3, "ECI"

    invoke-direct {v0, v3, v8, v1, v2}, Lio/nayuki/qrcodegen/QrSegment$Mode;-><init>(Ljava/lang/String;II[I)V

    sput-object v0, Lio/nayuki/qrcodegen/QrSegment$Mode;->ECI:Lio/nayuki/qrcodegen/QrSegment$Mode;

    invoke-static {}, Lio/nayuki/qrcodegen/QrSegment$Mode;->$values()[Lio/nayuki/qrcodegen/QrSegment$Mode;

    move-result-object v0

    sput-object v0, Lio/nayuki/qrcodegen/QrSegment$Mode;->$VALUES:[Lio/nayuki/qrcodegen/QrSegment$Mode;

    return-void
.end method

.method private varargs constructor <init>(Ljava/lang/String;II[I)V
    .locals 0
    .annotation system Ldalvik/annotation/Signature;
        value = {
            "(I[I)V"
        }
    .end annotation

    invoke-direct {p0, p1, p2}, Ljava/lang/Enum;-><init>(Ljava/lang/String;I)V

    iput p3, p0, Lio/nayuki/qrcodegen/QrSegment$Mode;->modeBits:I

    iput-object p4, p0, Lio/nayuki/qrcodegen/QrSegment$Mode;->numBitsCharCount:[I

    return-void
.end method

.method public static valueOf(Ljava/lang/String;)Lio/nayuki/qrcodegen/QrSegment$Mode;
    .locals 1

    const-class v0, Lio/nayuki/qrcodegen/QrSegment$Mode;

    invoke-static {v0, p0}, Ljava/lang/Enum;->valueOf(Ljava/lang/Class;Ljava/lang/String;)Ljava/lang/Enum;

    move-result-object p0

    check-cast p0, Lio/nayuki/qrcodegen/QrSegment$Mode;

    return-object p0
.end method

.method public static values()[Lio/nayuki/qrcodegen/QrSegment$Mode;
    .locals 1

    sget-object v0, Lio/nayuki/qrcodegen/QrSegment$Mode;->$VALUES:[Lio/nayuki/qrcodegen/QrSegment$Mode;

    invoke-virtual {v0}, [Lio/nayuki/qrcodegen/QrSegment$Mode;->clone()Ljava/lang/Object;

    move-result-object v0

    check-cast v0, [Lio/nayuki/qrcodegen/QrSegment$Mode;

    return-object v0
.end method


# virtual methods
.method public numCharCountBits(I)I
    .locals 1

    iget-object v0, p0, Lio/nayuki/qrcodegen/QrSegment$Mode;->numBitsCharCount:[I

    add-int/lit8 p1, p1, 0x7

    div-int/lit8 p1, p1, 0x11

    aget p1, v0, p1

    return p1
.end method
