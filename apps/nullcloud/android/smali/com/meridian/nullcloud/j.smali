.class public final synthetic Lcom/meridian/nullcloud/j;
.super Ljava/lang/Object;
.source "SourceFile"

# interfaces
.implements Lcom/meridian/nullcloud/o;


# instance fields
.field public final synthetic a:Lcom/meridian/nullcloud/MainActivity;

.field public final synthetic b:Ljava/lang/String;


# direct methods
.method public synthetic constructor <init>(Lcom/meridian/nullcloud/MainActivity;Ljava/lang/String;)V
    .locals 0

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    iput-object p1, p0, Lcom/meridian/nullcloud/j;->a:Lcom/meridian/nullcloud/MainActivity;

    iput-object p2, p0, Lcom/meridian/nullcloud/j;->b:Ljava/lang/String;

    return-void
.end method


# virtual methods
.method public final a(Ljava/lang/String;)V
    .locals 2

    sget v0, Lcom/meridian/nullcloud/MainActivity;->g:I

    iget-object v0, p0, Lcom/meridian/nullcloud/j;->a:Lcom/meridian/nullcloud/MainActivity;

    invoke-virtual {v0}, Ljava/lang/Object;->getClass()Ljava/lang/Class;

    iget-object v1, p0, Lcom/meridian/nullcloud/j;->b:Ljava/lang/String;

    invoke-static {v1}, Lcom/meridian/nullcloud/MainActivity;->e(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v1

    invoke-static {p1}, Lorg/json/JSONObject;->quote(Ljava/lang/String;)Ljava/lang/String;

    move-result-object p1

    filled-new-array {v1, p1}, [Ljava/lang/String;

    move-result-object p1

    const-string v1, "ncChunk"

    invoke-virtual {v0, v1, p1}, Lcom/meridian/nullcloud/MainActivity;->d(Ljava/lang/String;[Ljava/lang/String;)V

    return-void
.end method
