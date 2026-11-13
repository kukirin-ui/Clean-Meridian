.class public final Lcom/meridian/shell/D;
.super Ljava/lang/Object;
.source "SourceFile"


# instance fields
.field public final synthetic a:Lcom/meridian/shell/E;


# direct methods
.method public constructor <init>(Lcom/meridian/shell/E;)V
    .locals 0

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    iput-object p1, p0, Lcom/meridian/shell/D;->a:Lcom/meridian/shell/E;

    return-void
.end method


# virtual methods
.method public final a()Z
    .locals 12

    const/4 v0, 0x1

    iget-object v1, p0, Lcom/meridian/shell/D;->a:Lcom/meridian/shell/E;

    iget-object v2, v1, Lcom/meridian/shell/E;->d:Lcom/meridian/shell/MainActivity$Deck;

    iget-object v2, v2, Lcom/meridian/shell/MainActivity$Deck;->this$0:Lcom/meridian/shell/MainActivity;

    sget-object v3, Lcom/meridian/shell/MainActivity;->H:Ljava/lang/Object;

    invoke-virtual {v2}, Ljava/lang/Object;->getClass()Ljava/lang/Class;

    const/4 v2, 0x0

    const-wide/16 v3, 0x0

    :try_start_0
    invoke-static {}, Lcom/meridian/shell/MainActivity;->R()Lorg/json/JSONArray;

    move-result-object v5
    :try_end_0
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_1

    move v6, v2

    move-wide v7, v3

    :goto_0
    :try_start_1
    invoke-virtual {v5}, Lorg/json/JSONArray;->length()I

    move-result v9

    if-ge v6, v9, :cond_2

    invoke-virtual {v5, v6}, Lorg/json/JSONArray;->optJSONObject(I)Lorg/json/JSONObject;

    move-result-object v9

    if-eqz v9, :cond_0

    invoke-virtual {v5, v6}, Lorg/json/JSONArray;->optJSONObject(I)Lorg/json/JSONObject;

    move-result-object v9

    const-string v10, "c"

    invoke-virtual {v9, v10, v3, v4}, Lorg/json/JSONObject;->optDouble(Ljava/lang/String;D)D

    move-result-wide v9
    :try_end_1
    .catch Ljava/lang/Exception; {:try_start_1 .. :try_end_1} :catch_0

    goto :goto_1

    :catch_0
    move-wide v3, v7

    goto :goto_2

    :cond_0
    move-wide v9, v3

    :goto_1
    cmpl-double v11, v9, v7

    if-lez v11, :cond_1

    move-wide v7, v9

    :cond_1
    add-int/2addr v6, v0

    goto :goto_0

    :catch_1
    :goto_2
    move-wide v7, v3

    :cond_2
    iget v1, v1, Lcom/meridian/shell/E;->c:F

    float-to-double v3, v1

    cmpl-double v1, v7, v3

    if-ltz v1, :cond_3

    goto :goto_3

    :cond_3
    move v0, v2

    :goto_3
    return v0
.end method
