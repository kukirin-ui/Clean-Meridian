.class public final Lcom/meridian/shell/a;
.super Ljava/lang/Object;
.source "SourceFile"


# instance fields
.field public final a:Landroid/graphics/pdf/PdfDocument;

.field public final b:Landroid/graphics/Paint;

.field public final c:Landroid/graphics/Paint;

.field public final d:Landroid/graphics/Paint;

.field public final e:Landroid/graphics/Paint;

.field public f:Landroid/graphics/pdf/PdfDocument$Page;

.field public g:Landroid/graphics/Canvas;

.field public h:I

.field public i:F


# direct methods
.method public constructor <init>()V
    .locals 2

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    new-instance v0, Landroid/graphics/pdf/PdfDocument;

    invoke-direct {v0}, Landroid/graphics/pdf/PdfDocument;-><init>()V

    iput-object v0, p0, Lcom/meridian/shell/a;->a:Landroid/graphics/pdf/PdfDocument;

    const/high16 v0, 0x41a00000    # 20.0f

    const/4 v1, 0x1

    invoke-static {v0, v1}, Lcom/meridian/shell/a;->c(FZ)Landroid/graphics/Paint;

    move-result-object v0

    iput-object v0, p0, Lcom/meridian/shell/a;->b:Landroid/graphics/Paint;

    const/high16 v0, 0x41300000    # 11.0f

    invoke-static {v0, v1}, Lcom/meridian/shell/a;->c(FZ)Landroid/graphics/Paint;

    move-result-object v1

    iput-object v1, p0, Lcom/meridian/shell/a;->c:Landroid/graphics/Paint;

    const/4 v1, 0x0

    invoke-static {v0, v1}, Lcom/meridian/shell/a;->c(FZ)Landroid/graphics/Paint;

    move-result-object v0

    iput-object v0, p0, Lcom/meridian/shell/a;->d:Landroid/graphics/Paint;

    const/high16 v0, 0x41100000    # 9.0f

    invoke-static {v0, v1}, Lcom/meridian/shell/a;->c(FZ)Landroid/graphics/Paint;

    move-result-object v0

    iput-object v0, p0, Lcom/meridian/shell/a;->e:Landroid/graphics/Paint;

    iput v1, p0, Lcom/meridian/shell/a;->h:I

    return-void
.end method

.method public static c(FZ)Landroid/graphics/Paint;
    .locals 2

    new-instance v0, Landroid/graphics/Paint;

    const/4 v1, 0x1

    invoke-direct {v0, v1}, Landroid/graphics/Paint;-><init>(I)V

    invoke-virtual {v0, p0}, Landroid/graphics/Paint;->setTextSize(F)V

    const p0, -0xeeeeef

    invoke-virtual {v0, p0}, Landroid/graphics/Paint;->setColor(I)V

    sget-object p0, Landroid/graphics/Typeface;->SANS_SERIF:Landroid/graphics/Typeface;

    invoke-static {p0, p1}, Landroid/graphics/Typeface;->create(Landroid/graphics/Typeface;I)Landroid/graphics/Typeface;

    move-result-object p0

    invoke-virtual {v0, p0}, Landroid/graphics/Paint;->setTypeface(Landroid/graphics/Typeface;)Landroid/graphics/Typeface;

    return-object v0
.end method

.method public static d(Ljava/lang/String;Landroid/graphics/Paint;F)Ljava/util/ArrayList;
    .locals 13

    new-instance v0, Ljava/util/ArrayList;

    invoke-direct {v0}, Ljava/util/ArrayList;-><init>()V

    invoke-static {p0}, Ljava/lang/String;->valueOf(Ljava/lang/Object;)Ljava/lang/String;

    move-result-object p0

    const-string v1, "\n"

    invoke-virtual {p0, v1}, Ljava/lang/String;->split(Ljava/lang/String;)[Ljava/lang/String;

    move-result-object p0

    array-length v1, p0

    const/4 v2, 0x0

    move v3, v2

    :goto_0
    if-ge v3, v1, :cond_5

    aget-object v4, p0, v3

    new-instance v5, Ljava/lang/StringBuilder;

    invoke-direct {v5}, Ljava/lang/StringBuilder;-><init>()V

    const-string v6, " "

    invoke-virtual {v4, v6}, Ljava/lang/String;->split(Ljava/lang/String;)[Ljava/lang/String;

    move-result-object v4

    array-length v7, v4

    move v8, v2

    :goto_1
    if-ge v8, v7, :cond_4

    aget-object v9, v4, v8

    invoke-virtual {v5}, Ljava/lang/StringBuilder;->length()I

    move-result v10

    if-nez v10, :cond_0

    move-object v10, v9

    goto :goto_2

    :cond_0
    new-instance v10, Ljava/lang/StringBuilder;

    invoke-direct {v10}, Ljava/lang/StringBuilder;-><init>()V

    invoke-virtual {v10, v5}, Ljava/lang/StringBuilder;->append(Ljava/lang/Object;)Ljava/lang/StringBuilder;

    invoke-virtual {v10, v6}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v10, v9}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v10}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v10

    :goto_2
    invoke-virtual {p1, v10}, Landroid/graphics/Paint;->measureText(Ljava/lang/String;)F

    move-result v11

    cmpg-float v11, v11, p2

    if-gtz v11, :cond_1

    invoke-virtual {v5, v2}, Ljava/lang/StringBuilder;->setLength(I)V

    invoke-virtual {v5, v10}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    goto :goto_4

    :cond_1
    invoke-virtual {v5}, Ljava/lang/StringBuilder;->length()I

    move-result v10

    if-lez v10, :cond_2

    invoke-virtual {v5}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v10

    invoke-virtual {v0, v10}, Ljava/util/ArrayList;->add(Ljava/lang/Object;)Z

    :cond_2
    invoke-virtual {v5, v2}, Ljava/lang/StringBuilder;->setLength(I)V

    :goto_3
    invoke-virtual {p1, v9}, Landroid/graphics/Paint;->measureText(Ljava/lang/String;)F

    move-result v10

    cmpl-float v10, v10, p2

    if-lez v10, :cond_3

    invoke-virtual {v9}, Ljava/lang/String;->length()I

    move-result v10

    const/4 v11, 0x1

    if-le v10, v11, :cond_3

    const/4 v10, 0x0

    invoke-virtual {p1, v9, v11, p2, v10}, Landroid/graphics/Paint;->breakText(Ljava/lang/String;ZF[F)I

    move-result v10

    invoke-static {v11, v10}, Ljava/lang/Math;->max(II)I

    move-result v12

    invoke-virtual {v9, v2, v12}, Ljava/lang/String;->substring(II)Ljava/lang/String;

    move-result-object v12

    invoke-virtual {v0, v12}, Ljava/util/ArrayList;->add(Ljava/lang/Object;)Z

    invoke-static {v11, v10}, Ljava/lang/Math;->max(II)I

    move-result v10

    invoke-virtual {v9, v10}, Ljava/lang/String;->substring(I)Ljava/lang/String;

    move-result-object v9

    goto :goto_3

    :cond_3
    invoke-virtual {v5, v9}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    :goto_4
    add-int/lit8 v8, v8, 0x1

    goto :goto_1

    :cond_4
    invoke-virtual {v5}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v4

    invoke-virtual {v0, v4}, Ljava/util/ArrayList;->add(Ljava/lang/Object;)Z

    add-int/lit8 v3, v3, 0x1

    goto/16 :goto_0

    :cond_5
    return-object v0
.end method

.method public static e(Ljava/lang/String;Ljava/io/OutputStream;)V
    .locals 13

    new-instance v0, Lorg/json/JSONObject;

    invoke-direct {v0, p0}, Lorg/json/JSONObject;-><init>(Ljava/lang/String;)V

    new-instance p0, Lcom/meridian/shell/a;

    invoke-direct {p0}, Lcom/meridian/shell/a;-><init>()V

    invoke-virtual {p0}, Lcom/meridian/shell/a;->b()V

    const-string v1, "title"

    const-string v2, "Report"

    invoke-virtual {v0, v1, v2}, Lorg/json/JSONObject;->optString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v1

    iget-object v2, p0, Lcom/meridian/shell/a;->b:Landroid/graphics/Paint;

    const/high16 v3, 0x41f00000    # 30.0f

    invoke-virtual {p0, v1, v2, v3}, Lcom/meridian/shell/a;->a(Ljava/lang/String;Landroid/graphics/Paint;F)V

    const-string v1, "lines"

    invoke-virtual {v0, v1}, Lorg/json/JSONObject;->optJSONArray(Ljava/lang/String;)Lorg/json/JSONArray;

    move-result-object v1

    const/4 v2, 0x0

    move v3, v2

    :goto_0
    iget-object v4, p0, Lcom/meridian/shell/a;->d:Landroid/graphics/Paint;

    iget-object v5, p0, Lcom/meridian/shell/a;->c:Landroid/graphics/Paint;

    const/high16 v6, 0x41800000    # 16.0f

    const/high16 v7, 0x41900000    # 18.0f

    const-string v8, ""

    if-eqz v1, :cond_5

    invoke-virtual {v1}, Lorg/json/JSONArray;->length()I

    move-result v9

    if-ge v3, v9, :cond_5

    invoke-virtual {v1, v3}, Lorg/json/JSONArray;->optJSONArray(I)Lorg/json/JSONArray;

    move-result-object v9

    if-nez v9, :cond_0

    goto :goto_2

    :cond_0
    invoke-virtual {v9, v2, v8}, Lorg/json/JSONArray;->optString(ILjava/lang/String;)Ljava/lang/String;

    move-result-object v10

    const/4 v11, 0x1

    invoke-virtual {v9, v11, v8}, Lorg/json/JSONArray;->optString(ILjava/lang/String;)Ljava/lang/String;

    move-result-object v8

    iget v9, p0, Lcom/meridian/shell/a;->i:F

    add-float/2addr v9, v7

    const v11, 0x44468000    # 794.0f

    cmpl-float v9, v9, v11

    if-lez v9, :cond_1

    invoke-virtual {p0}, Lcom/meridian/shell/a;->b()V

    :cond_1
    iget v9, p0, Lcom/meridian/shell/a;->i:F

    add-float/2addr v9, v7

    iput v9, p0, Lcom/meridian/shell/a;->i:F

    iget-object v7, p0, Lcom/meridian/shell/a;->g:Landroid/graphics/Canvas;

    const/high16 v12, 0x42400000    # 48.0f

    invoke-virtual {v7, v10, v12, v9, v5}, Landroid/graphics/Canvas;->drawText(Ljava/lang/String;FFLandroid/graphics/Paint;)V

    const v5, 0x43a48000    # 329.0f

    invoke-static {v8, v4, v5}, Lcom/meridian/shell/a;->d(Ljava/lang/String;Landroid/graphics/Paint;F)Ljava/util/ArrayList;

    move-result-object v5

    move v7, v2

    :goto_1
    invoke-virtual {v5}, Ljava/util/ArrayList;->size()I

    move-result v8

    if-ge v7, v8, :cond_4

    if-lez v7, :cond_3

    iget v8, p0, Lcom/meridian/shell/a;->i:F

    add-float/2addr v8, v6

    cmpl-float v8, v8, v11

    if-lez v8, :cond_2

    invoke-virtual {p0}, Lcom/meridian/shell/a;->b()V

    :cond_2
    iget v8, p0, Lcom/meridian/shell/a;->i:F

    add-float/2addr v8, v6

    iput v8, p0, Lcom/meridian/shell/a;->i:F

    :cond_3
    iget-object v8, p0, Lcom/meridian/shell/a;->g:Landroid/graphics/Canvas;

    invoke-virtual {v5, v7}, Ljava/util/ArrayList;->get(I)Ljava/lang/Object;

    move-result-object v9

    check-cast v9, Ljava/lang/String;

    iget v10, p0, Lcom/meridian/shell/a;->i:F

    const/high16 v12, 0x435a0000    # 218.0f

    invoke-virtual {v8, v9, v12, v10, v4}, Landroid/graphics/Canvas;->drawText(Ljava/lang/String;FFLandroid/graphics/Paint;)V

    add-int/lit8 v7, v7, 0x1

    goto :goto_1

    :cond_4
    :goto_2
    add-int/lit8 v3, v3, 0x1

    goto :goto_0

    :cond_5
    const-string v1, "notes"

    invoke-virtual {v0, v1}, Lorg/json/JSONObject;->optJSONArray(Ljava/lang/String;)Lorg/json/JSONArray;

    move-result-object v1

    const v3, 0x43f98000    # 499.0f

    if-eqz v1, :cond_7

    invoke-virtual {v1}, Lorg/json/JSONArray;->length()I

    move-result v9

    if-lez v9, :cond_7

    iget v9, p0, Lcom/meridian/shell/a;->i:F

    const/high16 v10, 0x41600000    # 14.0f

    add-float/2addr v9, v10

    iput v9, p0, Lcom/meridian/shell/a;->i:F

    const-string v9, "head"

    const-string v10, "Notes"

    invoke-virtual {v0, v9, v10}, Lorg/json/JSONObject;->optString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v9

    invoke-virtual {p0, v9, v5, v7}, Lcom/meridian/shell/a;->a(Ljava/lang/String;Landroid/graphics/Paint;F)V

    :goto_3
    invoke-virtual {v1}, Lorg/json/JSONArray;->length()I

    move-result v5

    if-ge v2, v5, :cond_7

    invoke-virtual {v1, v2, v8}, Lorg/json/JSONArray;->optString(ILjava/lang/String;)Ljava/lang/String;

    move-result-object v5

    invoke-static {v5, v4, v3}, Lcom/meridian/shell/a;->d(Ljava/lang/String;Landroid/graphics/Paint;F)Ljava/util/ArrayList;

    move-result-object v5

    invoke-virtual {v5}, Ljava/util/ArrayList;->iterator()Ljava/util/Iterator;

    move-result-object v5

    :goto_4
    invoke-interface {v5}, Ljava/util/Iterator;->hasNext()Z

    move-result v9

    if-eqz v9, :cond_6

    invoke-interface {v5}, Ljava/util/Iterator;->next()Ljava/lang/Object;

    move-result-object v9

    check-cast v9, Ljava/lang/String;

    invoke-virtual {p0, v9, v4, v6}, Lcom/meridian/shell/a;->a(Ljava/lang/String;Landroid/graphics/Paint;F)V

    goto :goto_4

    :cond_6
    add-int/lit8 v2, v2, 0x1

    goto :goto_3

    :cond_7
    iget v1, p0, Lcom/meridian/shell/a;->i:F

    add-float/2addr v1, v7

    iput v1, p0, Lcom/meridian/shell/a;->i:F

    const-string v1, "footer"

    invoke-virtual {v0, v1, v8}, Lorg/json/JSONObject;->optString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v0

    iget-object v1, p0, Lcom/meridian/shell/a;->e:Landroid/graphics/Paint;

    invoke-static {v0, v1, v3}, Lcom/meridian/shell/a;->d(Ljava/lang/String;Landroid/graphics/Paint;F)Ljava/util/ArrayList;

    move-result-object v0

    invoke-virtual {v0}, Ljava/util/ArrayList;->iterator()Ljava/util/Iterator;

    move-result-object v0

    :goto_5
    invoke-interface {v0}, Ljava/util/Iterator;->hasNext()Z

    move-result v2

    if-eqz v2, :cond_8

    invoke-interface {v0}, Ljava/util/Iterator;->next()Ljava/lang/Object;

    move-result-object v2

    check-cast v2, Ljava/lang/String;

    const/high16 v3, 0x41500000    # 13.0f

    invoke-virtual {p0, v2, v1, v3}, Lcom/meridian/shell/a;->a(Ljava/lang/String;Landroid/graphics/Paint;F)V

    goto :goto_5

    :cond_8
    iget-object v0, p0, Lcom/meridian/shell/a;->a:Landroid/graphics/pdf/PdfDocument;

    iget-object p0, p0, Lcom/meridian/shell/a;->f:Landroid/graphics/pdf/PdfDocument$Page;

    invoke-virtual {v0, p0}, Landroid/graphics/pdf/PdfDocument;->finishPage(Landroid/graphics/pdf/PdfDocument$Page;)V

    invoke-virtual {v0, p1}, Landroid/graphics/pdf/PdfDocument;->writeTo(Ljava/io/OutputStream;)V

    invoke-virtual {v0}, Landroid/graphics/pdf/PdfDocument;->close()V

    return-void
.end method


# virtual methods
.method public final a(Ljava/lang/String;Landroid/graphics/Paint;F)V
    .locals 2

    iget v0, p0, Lcom/meridian/shell/a;->i:F

    add-float/2addr v0, p3

    const v1, 0x44468000    # 794.0f

    cmpl-float v0, v0, v1

    if-lez v0, :cond_0

    invoke-virtual {p0}, Lcom/meridian/shell/a;->b()V

    :cond_0
    iget v0, p0, Lcom/meridian/shell/a;->i:F

    add-float/2addr v0, p3

    iput v0, p0, Lcom/meridian/shell/a;->i:F

    iget-object p3, p0, Lcom/meridian/shell/a;->g:Landroid/graphics/Canvas;

    const/high16 v1, 0x42400000    # 48.0f

    invoke-virtual {p3, p1, v1, v0, p2}, Landroid/graphics/Canvas;->drawText(Ljava/lang/String;FFLandroid/graphics/Paint;)V

    return-void
.end method

.method public final b()V
    .locals 5

    iget-object v0, p0, Lcom/meridian/shell/a;->f:Landroid/graphics/pdf/PdfDocument$Page;

    iget-object v1, p0, Lcom/meridian/shell/a;->a:Landroid/graphics/pdf/PdfDocument;

    if-eqz v0, :cond_0

    invoke-virtual {v1, v0}, Landroid/graphics/pdf/PdfDocument;->finishPage(Landroid/graphics/pdf/PdfDocument$Page;)V

    :cond_0
    new-instance v0, Landroid/graphics/pdf/PdfDocument$PageInfo$Builder;

    iget v2, p0, Lcom/meridian/shell/a;->h:I

    add-int/lit8 v2, v2, 0x1

    iput v2, p0, Lcom/meridian/shell/a;->h:I

    const/16 v3, 0x253

    const/16 v4, 0x34a

    invoke-direct {v0, v3, v4, v2}, Landroid/graphics/pdf/PdfDocument$PageInfo$Builder;-><init>(III)V

    invoke-virtual {v0}, Landroid/graphics/pdf/PdfDocument$PageInfo$Builder;->create()Landroid/graphics/pdf/PdfDocument$PageInfo;

    move-result-object v0

    invoke-virtual {v1, v0}, Landroid/graphics/pdf/PdfDocument;->startPage(Landroid/graphics/pdf/PdfDocument$PageInfo;)Landroid/graphics/pdf/PdfDocument$Page;

    move-result-object v0

    iput-object v0, p0, Lcom/meridian/shell/a;->f:Landroid/graphics/pdf/PdfDocument$Page;

    invoke-virtual {v0}, Landroid/graphics/pdf/PdfDocument$Page;->getCanvas()Landroid/graphics/Canvas;

    move-result-object v0

    iput-object v0, p0, Lcom/meridian/shell/a;->g:Landroid/graphics/Canvas;

    const/high16 v0, 0x42400000    # 48.0f

    iput v0, p0, Lcom/meridian/shell/a;->i:F

    return-void
.end method
