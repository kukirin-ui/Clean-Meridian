.class public final Lio/nayuki/qrcodegen/BitBuffer;
.super Ljava/lang/Object;
.source "SourceFile"

# interfaces
.implements Ljava/lang/Cloneable;


# static fields
.field static final synthetic $assertionsDisabled:Z


# instance fields
.field private bitLength:I

.field private data:Ljava/util/BitSet;


# direct methods
.method public constructor <init>()V
    .locals 1

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    new-instance v0, Ljava/util/BitSet;

    invoke-direct {v0}, Ljava/util/BitSet;-><init>()V

    iput-object v0, p0, Lio/nayuki/qrcodegen/BitBuffer;->data:Ljava/util/BitSet;

    const/4 v0, 0x0

    iput v0, p0, Lio/nayuki/qrcodegen/BitBuffer;->bitLength:I

    return-void
.end method


# virtual methods
.method public appendBits(II)V
    .locals 3

    if-ltz p2, :cond_2

    const/16 v0, 0x1f

    if-gt p2, v0, :cond_2

    ushr-int v0, p1, p2

    if-nez v0, :cond_2

    const v0, 0x7fffffff

    iget v1, p0, Lio/nayuki/qrcodegen/BitBuffer;->bitLength:I

    sub-int/2addr v0, v1

    if-lt v0, p2, :cond_1

    add-int/lit8 p2, p2, -0x1

    :goto_0
    if-ltz p2, :cond_0

    iget-object v0, p0, Lio/nayuki/qrcodegen/BitBuffer;->data:Ljava/util/BitSet;

    iget v1, p0, Lio/nayuki/qrcodegen/BitBuffer;->bitLength:I

    invoke-static {p1, p2}, Lio/nayuki/qrcodegen/QrCode;->getBit(II)Z

    move-result v2

    invoke-virtual {v0, v1, v2}, Ljava/util/BitSet;->set(IZ)V

    add-int/lit8 p2, p2, -0x1

    iget v0, p0, Lio/nayuki/qrcodegen/BitBuffer;->bitLength:I

    add-int/lit8 v0, v0, 0x1

    iput v0, p0, Lio/nayuki/qrcodegen/BitBuffer;->bitLength:I

    goto :goto_0

    :cond_0
    return-void

    :cond_1
    new-instance p1, Ljava/lang/IllegalStateException;

    const-string p2, "Maximum length reached"

    invoke-direct {p1, p2}, Ljava/lang/IllegalStateException;-><init>(Ljava/lang/String;)V

    throw p1

    :cond_2
    new-instance p1, Ljava/lang/IllegalArgumentException;

    const-string p2, "Value out of range"

    invoke-direct {p1, p2}, Ljava/lang/IllegalArgumentException;-><init>(Ljava/lang/String;)V

    throw p1
.end method

.method public appendData(Lio/nayuki/qrcodegen/BitBuffer;)V
    .locals 4

    invoke-static {p1}, Ljava/util/Objects;->requireNonNull(Ljava/lang/Object;)Ljava/lang/Object;

    const v0, 0x7fffffff

    iget v1, p0, Lio/nayuki/qrcodegen/BitBuffer;->bitLength:I

    sub-int/2addr v0, v1

    iget v1, p1, Lio/nayuki/qrcodegen/BitBuffer;->bitLength:I

    if-lt v0, v1, :cond_1

    const/4 v0, 0x0

    :goto_0
    iget v1, p1, Lio/nayuki/qrcodegen/BitBuffer;->bitLength:I

    if-ge v0, v1, :cond_0

    iget-object v1, p0, Lio/nayuki/qrcodegen/BitBuffer;->data:Ljava/util/BitSet;

    iget v2, p0, Lio/nayuki/qrcodegen/BitBuffer;->bitLength:I

    iget-object v3, p1, Lio/nayuki/qrcodegen/BitBuffer;->data:Ljava/util/BitSet;

    invoke-virtual {v3, v0}, Ljava/util/BitSet;->get(I)Z

    move-result v3

    invoke-virtual {v1, v2, v3}, Ljava/util/BitSet;->set(IZ)V

    add-int/lit8 v0, v0, 0x1

    iget v1, p0, Lio/nayuki/qrcodegen/BitBuffer;->bitLength:I

    add-int/lit8 v1, v1, 0x1

    iput v1, p0, Lio/nayuki/qrcodegen/BitBuffer;->bitLength:I

    goto :goto_0

    :cond_0
    return-void

    :cond_1
    new-instance p1, Ljava/lang/IllegalStateException;

    const-string v0, "Maximum length reached"

    invoke-direct {p1, v0}, Ljava/lang/IllegalStateException;-><init>(Ljava/lang/String;)V

    throw p1
.end method

.method public bitLength()I
    .locals 1

    iget v0, p0, Lio/nayuki/qrcodegen/BitBuffer;->bitLength:I

    return v0
.end method

.method public clone()Lio/nayuki/qrcodegen/BitBuffer;
    .locals 2

    .line 2
    :try_start_0
    invoke-super {p0}, Ljava/lang/Object;->clone()Ljava/lang/Object;

    move-result-object v0

    check-cast v0, Lio/nayuki/qrcodegen/BitBuffer;

    .line 3
    iget-object v1, v0, Lio/nayuki/qrcodegen/BitBuffer;->data:Ljava/util/BitSet;

    invoke-virtual {v1}, Ljava/util/BitSet;->clone()Ljava/lang/Object;

    move-result-object v1

    check-cast v1, Ljava/util/BitSet;

    iput-object v1, v0, Lio/nayuki/qrcodegen/BitBuffer;->data:Ljava/util/BitSet;
    :try_end_0
    .catch Ljava/lang/CloneNotSupportedException; {:try_start_0 .. :try_end_0} :catch_0

    return-object v0

    :catch_0
    move-exception v0

    .line 4
    new-instance v1, Ljava/lang/AssertionError;

    invoke-direct {v1, v0}, Ljava/lang/AssertionError;-><init>(Ljava/lang/Object;)V

    throw v1
.end method

.method public bridge synthetic clone()Ljava/lang/Object;
    .locals 1

    .line 1
    invoke-virtual {p0}, Lio/nayuki/qrcodegen/BitBuffer;->clone()Lio/nayuki/qrcodegen/BitBuffer;

    move-result-object v0

    return-object v0
.end method

.method public getBit(I)I
    .locals 1

    if-ltz p1, :cond_0

    iget v0, p0, Lio/nayuki/qrcodegen/BitBuffer;->bitLength:I

    if-ge p1, v0, :cond_0

    iget-object v0, p0, Lio/nayuki/qrcodegen/BitBuffer;->data:Ljava/util/BitSet;

    invoke-virtual {v0, p1}, Ljava/util/BitSet;->get(I)Z

    move-result p1

    return p1

    :cond_0
    new-instance p1, Ljava/lang/IndexOutOfBoundsException;

    invoke-direct {p1}, Ljava/lang/IndexOutOfBoundsException;-><init>()V

    throw p1
.end method
