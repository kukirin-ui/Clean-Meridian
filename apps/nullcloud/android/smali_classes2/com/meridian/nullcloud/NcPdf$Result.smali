.class final Lcom/meridian/nullcloud/NcPdf$Result;
.super Ljava/lang/Object;
.source "NcPdf.java"


# annotations
.annotation system Ldalvik/annotation/EnclosingClass;
    value = Lcom/meridian/nullcloud/NcPdf;
.end annotation

.annotation system Ldalvik/annotation/InnerClass;
    accessFlags = 0x18
    name = "Result"
.end annotation


# instance fields
.field error:Ljava/lang/String;

.field pages:I

.field text:Ljava/lang/String;


# direct methods
.method constructor <init>()V
    .locals 1

    .prologue
    .line 19
    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    .line 20
    const-string v0, ""

    iput-object v0, p0, Lcom/meridian/nullcloud/NcPdf$Result;->text:Ljava/lang/String;

    return-void
.end method
