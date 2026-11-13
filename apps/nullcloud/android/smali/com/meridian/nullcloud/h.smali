.class public final synthetic Lcom/meridian/nullcloud/h;
.super Ljava/lang/Object;
.source "SourceFile"

# interfaces
.implements Landroid/webkit/ValueCallback;


# instance fields
.field public final synthetic a:Lcom/meridian/nullcloud/MainActivity;


# direct methods
.method public synthetic constructor <init>(Lcom/meridian/nullcloud/MainActivity;)V
    .locals 0

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    iput-object p1, p0, Lcom/meridian/nullcloud/h;->a:Lcom/meridian/nullcloud/MainActivity;

    return-void
.end method


# virtual methods
.method public final onReceiveValue(Ljava/lang/Object;)V
    .locals 1

    iget-object v0, p0, Lcom/meridian/nullcloud/h;->a:Lcom/meridian/nullcloud/MainActivity;

    check-cast p1, Ljava/lang/String;

    invoke-static {v0, p1}, Lcom/meridian/nullcloud/MainActivity;->a(Lcom/meridian/nullcloud/MainActivity;Ljava/lang/String;)V

    return-void
.end method
