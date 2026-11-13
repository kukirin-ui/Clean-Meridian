.class public final enum Lio/nayuki/qrcodegen/QrCode$Ecc;
.super Ljava/lang/Enum;
.source "SourceFile"


# annotations
.annotation system Ldalvik/annotation/EnclosingClass;
    value = Lio/nayuki/qrcodegen/QrCode;
.end annotation

.annotation system Ldalvik/annotation/InnerClass;
    accessFlags = 0x4019
    name = "Ecc"
.end annotation

.annotation system Ldalvik/annotation/Signature;
    value = {
        "Ljava/lang/Enum<",
        "Lio/nayuki/qrcodegen/QrCode$Ecc;",
        ">;"
    }
.end annotation


# static fields
.field private static final synthetic $VALUES:[Lio/nayuki/qrcodegen/QrCode$Ecc;

.field public static final enum HIGH:Lio/nayuki/qrcodegen/QrCode$Ecc;

.field public static final enum LOW:Lio/nayuki/qrcodegen/QrCode$Ecc;

.field public static final enum MEDIUM:Lio/nayuki/qrcodegen/QrCode$Ecc;

.field public static final enum QUARTILE:Lio/nayuki/qrcodegen/QrCode$Ecc;


# instance fields
.field final formatBits:I


# direct methods
.method private static synthetic $values()[Lio/nayuki/qrcodegen/QrCode$Ecc;
    .locals 4

    sget-object v0, Lio/nayuki/qrcodegen/QrCode$Ecc;->LOW:Lio/nayuki/qrcodegen/QrCode$Ecc;

    sget-object v1, Lio/nayuki/qrcodegen/QrCode$Ecc;->MEDIUM:Lio/nayuki/qrcodegen/QrCode$Ecc;

    sget-object v2, Lio/nayuki/qrcodegen/QrCode$Ecc;->QUARTILE:Lio/nayuki/qrcodegen/QrCode$Ecc;

    sget-object v3, Lio/nayuki/qrcodegen/QrCode$Ecc;->HIGH:Lio/nayuki/qrcodegen/QrCode$Ecc;

    filled-new-array {v0, v1, v2, v3}, [Lio/nayuki/qrcodegen/QrCode$Ecc;

    move-result-object v0

    return-object v0
.end method

.method static constructor <clinit>()V
    .locals 4

    new-instance v0, Lio/nayuki/qrcodegen/QrCode$Ecc;

    const-string v1, "LOW"

    const/4 v2, 0x0

    const/4 v3, 0x1

    invoke-direct {v0, v1, v2, v3}, Lio/nayuki/qrcodegen/QrCode$Ecc;-><init>(Ljava/lang/String;II)V

    sput-object v0, Lio/nayuki/qrcodegen/QrCode$Ecc;->LOW:Lio/nayuki/qrcodegen/QrCode$Ecc;

    new-instance v0, Lio/nayuki/qrcodegen/QrCode$Ecc;

    const-string v1, "MEDIUM"

    invoke-direct {v0, v1, v3, v2}, Lio/nayuki/qrcodegen/QrCode$Ecc;-><init>(Ljava/lang/String;II)V

    sput-object v0, Lio/nayuki/qrcodegen/QrCode$Ecc;->MEDIUM:Lio/nayuki/qrcodegen/QrCode$Ecc;

    new-instance v0, Lio/nayuki/qrcodegen/QrCode$Ecc;

    const-string v1, "QUARTILE"

    const/4 v2, 0x2

    const/4 v3, 0x3

    invoke-direct {v0, v1, v2, v3}, Lio/nayuki/qrcodegen/QrCode$Ecc;-><init>(Ljava/lang/String;II)V

    sput-object v0, Lio/nayuki/qrcodegen/QrCode$Ecc;->QUARTILE:Lio/nayuki/qrcodegen/QrCode$Ecc;

    new-instance v0, Lio/nayuki/qrcodegen/QrCode$Ecc;

    const-string v1, "HIGH"

    invoke-direct {v0, v1, v3, v2}, Lio/nayuki/qrcodegen/QrCode$Ecc;-><init>(Ljava/lang/String;II)V

    sput-object v0, Lio/nayuki/qrcodegen/QrCode$Ecc;->HIGH:Lio/nayuki/qrcodegen/QrCode$Ecc;

    invoke-static {}, Lio/nayuki/qrcodegen/QrCode$Ecc;->$values()[Lio/nayuki/qrcodegen/QrCode$Ecc;

    move-result-object v0

    sput-object v0, Lio/nayuki/qrcodegen/QrCode$Ecc;->$VALUES:[Lio/nayuki/qrcodegen/QrCode$Ecc;

    return-void
.end method

.method private constructor <init>(Ljava/lang/String;II)V
    .locals 0
    .annotation system Ldalvik/annotation/Signature;
        value = {
            "(I)V"
        }
    .end annotation

    invoke-direct {p0, p1, p2}, Ljava/lang/Enum;-><init>(Ljava/lang/String;I)V

    iput p3, p0, Lio/nayuki/qrcodegen/QrCode$Ecc;->formatBits:I

    return-void
.end method

.method public static valueOf(Ljava/lang/String;)Lio/nayuki/qrcodegen/QrCode$Ecc;
    .locals 1

    const-class v0, Lio/nayuki/qrcodegen/QrCode$Ecc;

    invoke-static {v0, p0}, Ljava/lang/Enum;->valueOf(Ljava/lang/Class;Ljava/lang/String;)Ljava/lang/Enum;

    move-result-object p0

    check-cast p0, Lio/nayuki/qrcodegen/QrCode$Ecc;

    return-object p0
.end method

.method public static values()[Lio/nayuki/qrcodegen/QrCode$Ecc;
    .locals 1

    sget-object v0, Lio/nayuki/qrcodegen/QrCode$Ecc;->$VALUES:[Lio/nayuki/qrcodegen/QrCode$Ecc;

    invoke-virtual {v0}, [Lio/nayuki/qrcodegen/QrCode$Ecc;->clone()Ljava/lang/Object;

    move-result-object v0

    check-cast v0, [Lio/nayuki/qrcodegen/QrCode$Ecc;

    return-object v0
.end method
