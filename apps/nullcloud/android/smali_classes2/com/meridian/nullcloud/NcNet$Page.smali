.class final Lcom/meridian/nullcloud/NcNet$Page;
.super Ljava/lang/Object;
.source "NcNet.java"


# annotations
.annotation system Ldalvik/annotation/EnclosingClass;
    value = Lcom/meridian/nullcloud/NcNet;
.end annotation

.annotation system Ldalvik/annotation/InnerClass;
    accessFlags = 0x18
    name = "Page"
.end annotation


# instance fields
.field body:Ljava/lang/String;

.field pdfFile:Ljava/io/File;

.field status:I

.field type:Ljava/lang/String;

.field url:Ljava/lang/String;


# direct methods
.method constructor <init>()V
    .locals 1

    .prologue
    .line 16
    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    .line 18
    const-string v0, ""

    iput-object v0, p0, Lcom/meridian/nullcloud/NcNet$Page;->url:Ljava/lang/String;

    .line 19
    const-string v0, ""

    iput-object v0, p0, Lcom/meridian/nullcloud/NcNet$Page;->type:Ljava/lang/String;

    .line 20
    const-string v0, ""

    iput-object v0, p0, Lcom/meridian/nullcloud/NcNet$Page;->body:Ljava/lang/String;

    return-void
.end method
